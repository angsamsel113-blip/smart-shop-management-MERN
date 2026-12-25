require('dotenv').config()

const ai = require('./config/gemini')

const testGemini = async () => {
    try {
        const response = await ai.interactions.create({
            model: 'gemini-3.8-flash',
            input: 'Hello! Introduce yourself briefly.'
        })

        console.log('Gemini Response:', response.output_text)

    } catch (error) {
        console.error('Gemini Error:', error.message)
    }
}

testGemini()