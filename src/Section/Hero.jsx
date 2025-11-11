import React from 'react'

const Hero = () => {
  return (
    <section
      className="relative min-h-screen flex items-center bg-cover bg-center bg-no-repeat"
      style={{
        backgroundImage: `
          url('https://images.pexels.com/photos/302894/pexels-photo-302894.jpeg?cs=srgb&dl=pexels-chevanon-302894.jpg&fm=jpg')
        `
      }}
    >
      {/* 🔹 Overlay di bawah teks */}
      <div className="absolute inset-0 bg-black/40 z-0" />

      {/* 🔹 Konten di atas overlay */}
      <div className="relative z-10 max-w-7xl mx-auto px-6 py-20 w-full">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          {/* Left Content */}
          <div className="space-y-6 text-white">
            <div className="inline-block px-3 py-1 bg-black text-white text-xs font-medium rounded">
              NEW
            </div>

            <h1 className="text-5xl md:text-6xl font-bold leading-tight drop-shadow-lg">
              Oyabun Coffee
            </h1>

            <p className="text-gray-100 text-lg max-w-lg">
              Manage queue with ease using our advanced kiosk system designed for efficiency and user-friendliness.
            </p>

            <div className="flex items-center gap-4">
              <button className="px-6 py-3 bg-black text-white font-medium rounded hover:bg-gray-100 transition-colors">
                Simulation
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default Hero