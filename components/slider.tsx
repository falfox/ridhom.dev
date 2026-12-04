'use client'

import React, { useEffect, useRef, useState } from 'react'
import { animate, motion, useMotionValue } from 'framer-motion'

const images = [
  'cats/cimenk.png',
  'cats/mamba_and_scoopy.png',
  'cats/regal.png',
  'cats/dino.jpg',
]

const Slider = () => {
  const ref = useRef<HTMLDivElement>(null)
  const x = useMotionValue(0)
  const [page, setPage] = useState(0)
  const [width, setWidth] = useState(0)

  useEffect(() => {
    const element = ref.current
    if (!element) return
    const observer = new ResizeObserver(() => setWidth(element.clientWidth))
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  // Keeps the current slide aligned when the box is resized
  const pageRef = useRef(page)
  pageRef.current = page
  useEffect(() => {
    x.set(-pageRef.current * width)
  }, [width, x])

  const goTo = (index: number) => {
    const next = Math.max(0, Math.min(images.length - 1, index))
    setPage(next)
    animate(x, -next * width, { type: 'spring', stiffness: 300, damping: 32 })
  }

  return (
    <div
      ref={ref}
      className="relative w-full overflow-hidden border rounded-lg touch-pan-y aspect-square shrink-0 border-white/10"
    >
      <motion.div
        className="flex h-full select-none cursor-grab active:cursor-grabbing"
        style={{ x }}
        drag="x"
        dragConstraints={{ left: -(images.length - 1) * width, right: 0 }}
        dragElastic={0.2}
        dragMomentum={false}
        onDragEnd={(e, { offset, velocity }) => {
          // A short flick or a drag past a fifth of the box changes slide
          const distance = offset.x + velocity.x * 0.2
          const step = Math.abs(distance) > width / 5 ? -Math.sign(distance) : 0
          goTo(page + step)
        }}
      >
        {images.map((image) => (
          <img
            key={image}
            className="object-cover w-full h-full shrink-0"
            src={image}
            alt=""
            draggable={false}
          />
        ))}
      </motion.div>
      <div className="absolute left-0 right-0 flex items-center justify-center pointer-events-none bottom-3">
        <div className="flex p-2 mx-auto space-x-2 bg-gray-900 border rounded-full pointer-events-auto border-white/10">
          {images.map((image, index) => (
            <button
              key={image}
              type="button"
              aria-label={`Show photo ${index + 1}`}
              className={`w-2 h-2 rounded-full ${
                page === index ? 'bg-white' : 'bg-gray-400'
              }`}
              onClick={() => goTo(index)}
            />
          ))}
        </div>
      </div>
    </div>
  )
}

export default Slider
