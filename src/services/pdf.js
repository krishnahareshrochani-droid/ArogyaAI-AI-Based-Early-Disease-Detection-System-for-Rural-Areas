/**
 * PDF health-report generation.
 * Builds a government-style PDF containing: patient details (with anonymous
 * option), all entered symptoms, the AI risk assessment, date/time, a QR code
 * doctors can scan to view the full digital report, and relevant government
 * scheme information. The generated file is then displayed to the user via
 * react-native-pdf (PDF viewer) and can be shared on WhatsApp.
 *
 * Generation uses expo-print (HTML -> PDF) which is robust on-device and needs
 * no internet; react-native-pdf renders the resulting file.
 */
import * as Print from 'expo-print';
import * as FileSystem from 'expo-file-system';
import QRCode from 'qrcode';

import i18n, { getResourceObject } from '../i18n';
import { GOVT_SCHEMES } from '../config/constants';

function fmtDate(iso) {
  try {
    return new Date(iso).toLocaleString();
  } catch (e) {
    return iso;
  }
}

function escapeHtml(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

/**
 * @param {Object} params
 * @param {Object} params.result        output of runInference / scorer
 * @param {Object} params.inputs        symptom answers
 * @param {Object} [params.profile]     { age, gender, district }
 * @param {boolean} [params.anonymous]
 * @param {string} [params.language]
 * @param {string} [params.reportUrl]   URL encoded in the QR (digital report)
 */
export async function generateHealthReport({
  result,
  inputs = {},
  profile = {},
  anonymous = false,
  language = 'en',
  reportUrl = 'https://arogyaai.in/r/',
}) {
  const t = i18n.getFixedT(language);
  const diseaseKey = result.disease; // tb | diabetes | anaemia
  const scheme = GOVT_SCHEMES[diseaseKey] || GOVT_SCHEMES.general;

  // Build QR payload (shareable, privacy-safe digital report reference).
  const recordRef = {
    id: result.id || `local-${Date.now()}`,
    d: diseaseKey,
    r: result.riskPercent,
    l: result.riskLevel,
    c: result.confidence,
    ts: result.createdAt || new Date().toISOString(),
  };
  const qrDataUrl = await QRCode.toDataURL(
    reportUrl + encodeURIComponent(JSON.stringify(recordRef)),
    { width: 220, margin: 1 }
  );

  const patientLine = anonymous
    ? `<b>Patient:</b> Anonymous (no personal data collected)`
    : `<b>Patient:</b> ${escapeHtml(profile.age || '—')} yrs, ${escapeHtml(
        profile.gender || '—'
      )}, ${escapeHtml(profile.district || '—')}`;

  const symptomRows = Object.entries(inputs)
    .map(([k, v]) => `<tr><td>${escapeHtml(k)}</td><td>${escapeHtml(String(v))}</td></tr>`)
    .join('');

  const factors = (result.contributingFactors || [])
    .map((f) => `<li>${escapeHtml(f)}</li>`)
    .join('');

  const rec = (getResourceObject(language, `recommendations.${diseaseKey}.actionSteps`) || []).map(
    (s) => `<li>${escapeHtml(s)}</li>`
  ).join('');

  const html = `
  <html>
   <head>
     <meta charset="utf-8"/>
     <style>
       body{font-family:DejaVu Sans,sans-serif;color:#1a1a1a;padding:24px}
       h1{color:#2E7D32;font-size:22px}
       h2{color:#1565C0;font-size:16px;margin-top:18px}
       .risk{font-size:28px;font-weight:bold}
       table{width:100%;border-collapse:collapse;margin-top:6px}
       td{border:1px solid #ccc;padding:6px 8px;font-size:13px}
       .badge{padding:6px 12px;border-radius:6px;color:#fff;display:inline-block}
       .low{background:#2E7D32}.medium{background:#EF6C00}.high{background:#C62828}
       .qr{margin-top:16px}
       .small{font-size:11px;color:#5a5a5a}
       .disclaimer{margin-top:16px;background:#F5F7F5;padding:10px;border-left:4px solid #EF6C00;font-size:12px}
     </style>
   </head>
   <body>
     <h1>ArogyaAI — ${escapeHtml(t(`disease.${diseaseKey}Title`))}</h1>
     <p class="small">Generated: ${escapeHtml(fmtDate(recordRef.ts))}</p>
     <p>${patientLine}</p>

     <h2>${escapeHtml(t('result.riskLevel'))}</h2>
     <p class="risk">
       <span class="badge ${result.riskLevel}">${escapeHtml(
    t(`result.${result.riskLevel}`)
  )}</span>
       &nbsp; ${result.riskPercent}% &nbsp;·&nbsp; ${escapeHtml(t('result.confidence'))}: ${Math.round(
    result.confidence * 100
  )}%
     </p>

     <h2>${escapeHtml(t('result.contributingFactors'))}</h2>
     <ul>${factors}</ul>

     <h2>${escapeHtml(t('disease.chooseMethod'))}</h2>
     <table><tbody>${symptomRows}</tbody></table>

     <h2>${escapeHtml(t('result.actionSteps'))}</h2>
     <ol>${rec}</ol>

     <h2>Government Scheme</h2>
     <p><b>${escapeHtml(scheme.name)}</b><br/>${escapeHtml(scheme.description)}</p>

     <div class="disclaimer">
       ${escapeHtml(t('result.disclaimer'))}
     </div>

     <div class="qr">
       <p class="small">Scan to view the full digital report:</p>
       <img src="${qrDataUrl}" width="160" height="160"/>
     </div>
   </body>
  </html>`;

  const { uri } = await Print.printToFileAsync({ html, base64: false });
  // Copy to a stable, shareable location.
  const dest = `${FileSystem.documentDirectory}arogyaai_report_${recordRef.id}.pdf`;
  await FileSystem.copyAsync({ from: uri, to: dest });
  return { uri: dest, recordRef };
}

export default { generateHealthReport };
