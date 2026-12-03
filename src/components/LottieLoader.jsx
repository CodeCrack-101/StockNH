import React, { useEffect, useState } from 'react'
import { LottieLight } from 'lottie-react'
import { unzipSync, strFromU8 } from 'fflate'
import loadingLottieUrl from '../Public/loading.lottie?url'
import './LottieLoader.css'

const animationPromiseCache = new Map()
const animationDataCache = new Map()

const loadDotLottieJson = async (src) => {
  if (animationDataCache.has(src)) {
    return animationDataCache.get(src)
  }

  if (animationPromiseCache.has(src)) {
    return animationPromiseCache.get(src)
  }

  const promise = (async () => {
    const response = await fetch(src)
    if (!response.ok) {
      throw new Error(`Failed to fetch Lottie animation (${response.status})`)
    }

    const buffer = await response.arrayBuffer()
    const bytes = new Uint8Array(buffer)
    let parsed

    // Unzip .lottie archive (ZIP header starts with 'PK' -> 0x50, 0x4b)
    if (bytes[0] === 0x50 && bytes[1] === 0x4b) {
      const files = unzipSync(bytes)
      const animEntryKey =
        Object.keys(files).find(
          (key) => key.startsWith('animations/') && key.endsWith('.json')
        ) ||
        Object.keys(files).find(
          (key) => key.endsWith('.json') && !key.endsWith('manifest.json')
        )

      if (!animEntryKey) {
        throw new Error('No animation JSON found inside .lottie archive')
      }

      parsed = JSON.parse(strFromU8(files[animEntryKey]))
    } else {
      parsed = JSON.parse(new TextDecoder().decode(bytes))
    }

    animationDataCache.set(src, parsed)
    return parsed
  })().catch((err) => {
    animationPromiseCache.delete(src)
    throw err
  })

  animationPromiseCache.set(src, promise)
  return promise
}

// Preload loading.lottie immediately on module import
loadDotLottieJson(loadingLottieUrl).catch(() => {})

export default function LottieLoader({
  size = 48,
  label = '',
  inline = false,
  decorative = false,
}) {
  const [animationData, setAnimationData] = useState(
    () => animationDataCache.get(loadingLottieUrl) || null
  )
  const [loadFailed, setLoadFailed] = useState(false)

  useEffect(() => {
    if (animationData) return undefined

    let active = true
    loadDotLottieJson(loadingLottieUrl)
      .then((data) => {
        if (active) setAnimationData(data)
      })
      .catch(() => {
        if (active) setLoadFailed(true)
      })

    return () => {
      active = false
    }
  }, [animationData])

  const aspectRatio =
    animationData?.w && animationData?.h
      ? animationData.w / animationData.h
      : 4 / 3
  const canvasWidth = Math.round(size * aspectRatio)
  const announceStatus = Boolean(label) && !decorative

  return (
    <span
      className={`lottie-loader ${inline ? 'lottie-loader-inline' : ''}`}
      role={announceStatus ? 'status' : undefined}
      aria-live={announceStatus ? 'polite' : undefined}
      aria-hidden={decorative ? 'true' : undefined}
    >
      <span
        className="lottie-canvas"
        style={{ width: canvasWidth, height: size }}
        aria-hidden="true"
      >
        {animationData ? (
          <LottieLight
            as="span"
            src={animationData}
            loop
            autoplay
            style={{ display: 'block', width: '100%', height: '100%' }}
          />
        ) : loadFailed ? (
          <progress
            className="lottie-fallback-spinner"
            aria-label={label || 'Loading'}
            style={{ '--size': `${Math.max(18, Math.round(size * 0.72))}px` }}
          />
        ) : null}
      </span>
      {label && <span className="lottie-label">{label}</span>}
    </span>
  )
}
