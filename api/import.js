/**
 * api/import.js — Proxy sicuro per Google Gemini Vision API
 * La GEMINI_API_KEY non è mai esposta al browser
 */
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })

  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) return res.status(500).json({ error: 'GEMINI_API_KEY non configurata' })

  const { imageBase64, mimeType } = req.body
  if (!imageBase64) return res.status(400).json({ error: 'Nessun file ricevuto' })

  const PROMPT = `Sei un assistente che analizza schede di allenamento.
Analizza questo file ed estrai TUTTI gli esercizi con serie e ripetizioni.
Rispondi ESCLUSIVAMENTE con JSON valido, niente altro testo o backtick.
Schema: {"name":"Nome Scheda","exercises":[{"name":"Nome Esercizio","sets":3,"reps":10}]}
- sets e reps devono essere numeri interi
- Se non trovi un nome usa "Scheda Importata"`

  try {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`
    const body = {
      contents: [{ parts: [
        { text: PROMPT },
        { inline_data: { mime_type: mimeType || 'image/jpeg', data: imageBase64 } }
      ]}],
      generationConfig: { temperature: 0.1, maxOutputTokens: 2048 }
    }
    const r = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
    const data = await r.json()
    if (!r.ok) return res.status(r.status).json({ error: data?.error?.message || 'Errore Gemini' })
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || ''
    return res.status(200).json({ text })
  } catch (e) {
    return res.status(500).json({ error: e.message })
  }
}
