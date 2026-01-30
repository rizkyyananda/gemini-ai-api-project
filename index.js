import 'dotenv/config'
import express from 'express'
import { GoogleGenAI } from '@google/genai'
import multer from 'multer'

const app = express()
const ai = new GoogleGenAI({ apiKey: process.env.GOOGLE_API_KEY })

const GEMINI_MODEL = 'gemini-2.5-flash'

const upload = multer({ storage: multer.memoryStorage() })

app.use(express.json())

/* ================= TEXT GENERATION ================= */
app.post('/generate-text', async (req, res) => {
  try {
    const { prompt } = req.body

    if (!prompt) {
      return res.status(400).json({ error: 'prompt is required' })
    }

    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: [
        {
          role: 'user',
          parts: [{ text: prompt }],
        },
      ],
    })

    const result =
      response.candidates?.[0]?.content?.parts?.[0]?.text || ''

    res.status(200).json({ result })
  } catch (error) {
    console.error('Error generating text:', error)
    res.status(500).json({ error: 'Failed to generate text' })
  }
})

/* ================= IMAGE GENERATION ================= */
app.post('/generate-image', upload.single('image'), async (req, res) => {
  try {
    const { prompt } = req.body

    if (!prompt) {
      return res.status(400).json({ error: 'prompt is required' })
    }

    if (!req.file) {
      return res.status(400).json({ error: 'image file is required' })
    }

    const base64Image = req.file.buffer.toString('base64')

    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: [
        {
          role: 'user',
          parts: [
            { text: prompt },
            {
              inlineData: {
                data: base64Image,
                mimeType: req.file.mimetype,
              },
            },
          ],
        },
      ],
    })

    res.status(200).json({
        result: response.text
    })
  } catch (error) {
    console.error('Error generating image:', error)
    res.status(500).json({ error: 'Failed to generate image' })
  }
})

/* ================= SERVER ================= */
const PORT = process.env.PORT || 3000
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`)
})
