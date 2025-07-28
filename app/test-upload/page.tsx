'use client'

import { useState, useRef } from 'react'

export default function TestUpload() {
  const [photoPreview, setPhotoPreview] = useState<string>('')
  const [showMessage, setShowMessage] = useState(false)
  const photoInputRef = useRef<HTMLInputElement>(null)

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    console.log('📸 Photo changed!')
    const file = e.target.files?.[0]
    if (file) {
      const url = URL.createObjectURL(file)
      setPhotoPreview(url)
    }
  }

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-8">Test Upload</h1>
      
      {/* Test simple upload */}
      <div className="mb-8 border p-4 rounded">
        <h2 className="font-bold mb-4">Test 1: Upload simple</h2>
        <input
          ref={photoInputRef}
          type="file"
          accept="image/*"
          onChange={handlePhotoChange}
          className="hidden"
        />
        
        <button
          onClick={() => {
            console.log('Button clicked!', photoInputRef.current)
            photoInputRef.current?.click()
          }}
          className="bg-orange-500 text-white px-4 py-2 rounded hover:bg-orange-600"
        >
          Cliquer pour upload
        </button>
        
        {photoPreview && (
          <div className="mt-4">
            <img src={photoPreview} alt="Preview" className="w-32 h-32 object-cover" />
          </div>
        )}
      </div>

      {/* Test toggle */}
      <div className="mb-8 border p-4 rounded">
        <h2 className="font-bold mb-4">Test 2: Toggle message</h2>
        <button
          onClick={() => {
            console.log('Toggle clicked! Current:', showMessage)
            setShowMessage(!showMessage)
          }}
          className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
        >
          Toggle Message (current: {showMessage ? 'ON' : 'OFF'})
        </button>
        
        {showMessage && (
          <div className="mt-4 p-4 bg-gray-100 rounded">
            <p>Message is visible!</p>
          </div>
        )}
      </div>

      {/* Test zone cliquable */}
      <div className="mb-8 border p-4 rounded">
        <h2 className="font-bold mb-4">Test 3: Zone cliquable</h2>
        <input
          type="file"
          accept="image/*"
          onChange={(e) => console.log('File selected:', e.target.files?.[0]?.name)}
          className="hidden"
          id="test-input"
        />
        
        <div
          onClick={() => {
            console.log('Zone clicked!')
            document.getElementById('test-input')?.click()
          }}
          className="w-full h-32 border-2 border-dashed border-gray-300 rounded hover:border-orange-400 hover:bg-orange-50 cursor-pointer flex items-center justify-center"
        >
          <span>Cliquez ici pour upload</span>
        </div>
      </div>
    </div>
  )
}