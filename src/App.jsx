import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import './App.css'
import { isSupabaseConfigured, supabase } from './lib/supabase'

import raceTrack from './assets/race-track.png'
import catWaiting from './assets/munchkin-orange-waiting.png'
import catRunning from './assets/munchkin-orange-running.png'
import catWinning from './assets/munchkin-orange-winning.png'
import catLosing from './assets/munchkin-orange-losing.png'
import capybaraWaiting from './assets/capybara-waiting.png'
import capybaraRunning from './assets/capybara-running.png'
import capybaraWinning from './assets/capybara-winning.png'
import capybaraLosing from './assets/capybara-losing.png'
import corgiWaiting from './assets/corgi-waiting.png'
import corgiRunning from './assets/corgi-running.png'
import corgiWinning from './assets/corgi-winning.png'
import corgiLosing from './assets/corgi-losing.png'

const characters = [
  {
    id: 'cat',
    name: 'Munchkin oren',
    shortName: 'Kucing',
    states: { waiting: catWaiting, running: catRunning, winning: catWinning, losing: catLosing },
  },
  {
    id: 'capybara',
    name: 'Capybara',
    shortName: 'Capybara',
    states: { waiting: capybaraWaiting, running: capybaraRunning, winning: capybaraWinning, losing: capybaraLosing },
  },
  {
    id: 'corgi',
    name: 'Corgi',
    shortName: 'Corgi',
    states: { waiting: corgiWaiting, running: corgiRunning, winning: corgiWinning, losing: corgiLosing },
  },
]

const passages = [
  'Pagi yang cerah menyapa taman kecil tempat para hewan berkumpul untuk latihan mengetik. Kucing oren merapikan syalnya, capybara membawa bekal wortel, dan corgi memeriksa garis mulai. Mereka sepakat berlomba dengan santai, membaca setiap kata dengan teliti, lalu menekan spasi setelah satu kata selesai. Angin membawa aroma bunga, burung bernyanyi di dahan, dan semua teman bersorak memberi semangat. Tidak penting siapa yang paling cepat, karena setiap latihan membuat jari semakin lincah dan hati semakin gembira. Saat bendera berkibar, mereka siap melaju bersama menuju garis akhir.' ,
  'Di sebuah lintasan berwarna peach, tiga sahabat menemukan papan berisi cerita baru. Mereka harus mengetik kalimat demi kalimat sambil menjaga ketepatan setiap huruf. Kucing memilih posisi nyaman, capybara menarik napas panjang, sementara corgi menggoyangkan ekornya dengan semangat. Penonton kecil duduk di balik pagar kayu dan menyiapkan lonceng kemenangan. Ketika hitungan selesai, mereka mulai mengetik dengan ritme yang tenang. Jika ada huruf keliru, mereka berhenti sejenak, memperbaikinya, lalu melanjutkan perjalanan. Lintasan itu dipenuhi bunga mungil dan jejak kaki yang mengarah ke garis finish.' ,
  'Sore itu matahari membuat langit berwarna madu. Para pembalap hewan berkumpul di bawah pohon rindang untuk mencoba track pilihan mereka. Setiap peserta mendapat teks berbeda tentang petualangan di kebun, lengkap dengan kupu kupu, buah matang, dan hujan yang turun perlahan. Mereka membaca kata yang muncul, mengetiknya satu per satu, lalu berpindah setelah spasi diterima. Teman teman di tepi lintasan ikut menghitung kemajuan dengan riang. Walau kecepatan setiap hewan tidak sama, semuanya berusaha menjaga akurasi dan menikmati permainan sampai tulisan terakhir selesai.' ,
]

function getRandomPassage() {
  return passages[Math.floor(Math.random() * passages.length)]
}

function playerStorageKey(roomCode) {
  return `pembalap-imoet:player:${roomCode}`
}

function sampleTrackPassage(content) {
  const trackWords = content?.trim().split(/\s+/).filter(Boolean) ?? []
  if (!trackWords.length) return ''
  const excerptLength = Math.min(50, trackWords.length)
  const maxStart = Math.max(0, trackWords.length - excerptLength)
  const start = Math.floor(Math.random() * (maxStart + 1))
  return trackWords.slice(start, start + excerptLength).join(' ')
}

async function getFreshRaceTrack(previousPassage) {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('race_tracks')
      .select('title, content')
      .eq('is_active', true)

    if (!error && data?.length) {
      const options = data
        .map((track) => ({ title: track.title, text: sampleTrackPassage(track.content) }))
        .filter((track) => track.text && track.text !== previousPassage)
      if (options.length) return options[Math.floor(Math.random() * options.length)]
    }
  }

  const alternatives = passages.filter((text) => text !== previousPassage)
  const text = alternatives.length ? alternatives[Math.floor(Math.random() * alternatives.length)] : getRandomPassage()
  return { title: 'Taman Ceria', text }
}

function PawMark() {
  return (
    <svg className="brand-paw" viewBox="0 0 56 56" aria-hidden="true" shapeRendering="crispEdges">
      <rect x="17" y="4" width="9" height="9" fill="#f28c78" />
      <rect x="30" y="3" width="9" height="10" fill="#f28c78" />
      <rect x="5" y="17" width="10" height="9" fill="#f28c78" />
      <rect x="41" y="16" width="10" height="10" fill="#f28c78" />
      <path d="M12 31h5v-5h8v-4h8v4h8v5h5v13h-5v5H17v-5h-5z" fill="#352f2a" />
      <path d="M17 31h5v-5h16v5h5v12h-5v4H22v-4h-5z" fill="#f28c78" />
      <rect x="23" y="34" width="10" height="5" fill="#ffd1ad" />
    </svg>
  )
}

function SiteHeader({ onBack, lobby = false }) {
  return (
    <header className="site-header">
      <div className="brand" aria-label="PembalapImoet">
        <PawMark />
        <span>Pembalap<span className="brand-highlight">Imoet</span></span>
      </div>
      {lobby ? (
        <button className="nav-back" type="button" onClick={onBack}>← Beranda</button>
      ) : (
        <nav className="main-nav" aria-label="Navigasi utama">
          <span className="nav-item nav-item--active">Beranda</span>
        </nav>
      )}
    </header>
  )
}

function HomePage({ onCreateRoom, onInviteFriend, onCreateTrack, hasRoom }) {
  return (
    <main className="home-page">
      <div className="pixel-corner pixel-corner--left" aria-hidden="true" />
      <div className="pixel-corner pixel-corner--right" aria-hidden="true" />
      <SiteHeader />
      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-copy">
          <p className="eyebrow"><span className="eyebrow-pixel" /> ARCADE MENGETIK YANG IMOET</p>
          <h1 id="hero-title">Balapan seru,<br />ditemani<br /><span>hewan lucu</span></h1>
          <p className="hero-subtitle">Ajak teman dan berlomba mengetik bersama.</p>
          <button className="hero-cta" type="button" onClick={onCreateRoom}>Mulai balapan</button>
        </div>
        <div className="hero-art-wrap">
          <img className="race-scene" src="/race-scene.png" alt="Kucing, anjing, dan capybara berlari di lintasan" />
        </div>
      </section>
      <section className="feature-grid" aria-label="Fitur utama">
        <article className="feature-card feature-card--race">
          <div className="feature-art feature-art--friends" aria-hidden="true"><img src="/feature-friends.png" alt="" /></div>
          <div className="feature-copy">
            <h2>Balapan<br />dengan teman</h2>
            <p>Buat ruang pribadi dan bagikan tautannya.</p>
            <button className="feature-button" type="button" onClick={hasRoom ? onInviteFriend : onCreateRoom}>{hasRoom ? 'Undang teman' : 'Buat ruang'}</button>
          </div>
        </article>
        <article className="feature-card feature-card--lyrics">
          <div className="feature-art feature-art--lyrics" aria-hidden="true"><img src="/feature-lyrics.png" alt="" /></div>
          <div className="feature-copy">
            <h2>Tambah lirik</h2>
            <p>Jadikan lirik pilihanmu track balapan.</p>
            <button className="feature-button" type="button" onClick={onCreateTrack}>Buat track</button>
          </div>
        </article>
      </section>
    </main>
  )
}

function RaceLobby({ onBack, roomInfo, onInviteFriend }) {
  const [selectedId, setSelectedId] = useState('cat')
  const [raceState, setRaceState] = useState('setup')
  const [countdown, setCountdown] = useState(5)
  const [passage, setPassage] = useState(() => roomInfo?.room?.track_text || getRandomPassage())
  const [raceTrackTitle, setRaceTrackTitle] = useState(() => roomInfo?.room?.track_title || 'Taman Ceria')
  const [wordIndex, setWordIndex] = useState(0)
  const [typedWord, setTypedWord] = useState('')
  const [completedWords, setCompletedWords] = useState(0)
  const [correctKeys, setCorrectKeys] = useState(0)
  const [totalKeys, setTotalKeys] = useState(0)
  const [startTime, setStartTime] = useState(null)
  const [elapsedMs, setElapsedMs] = useState(0)
  const [feedback, setFeedback] = useState('')
  const [showCharacterPicker, setShowCharacterPicker] = useState(false)
  const inputRef = useRef(null)
  const channelRef = useRef(null)
  const selectedIdRef = useRef(selectedId)
  selectedIdRef.current = selectedId
  const [opponent, setOpponent] = useState(null)
  const [promotedToHost, setPromotedToHost] = useState(false)
  const [raceWinnerId, setRaceWinnerId] = useState(null)
  const [realtimeStatus, setRealtimeStatus] = useState('CONNECTING')
  const [countdownEndsAt, setCountdownEndsAt] = useState(null)
  const [isPreparingReplay, setIsPreparingReplay] = useState(false)
  const [replayRequested, setReplayRequested] = useState(false)
  const [replayRequesterName, setReplayRequesterName] = useState('')
  const isMultiplayer = Boolean(roomInfo?.room?.room_code && roomInfo?.player?.id)
  const localPlayer = roomInfo?.player
  const activeSeat = isMultiplayer
    ? (localPlayer?.seat === 1 || promotedToHost ? 1 : 2)
    : null
  const currentCharacter = characters.find((character) => character.id === selectedId) ?? characters[0]
  const words = useMemo(() => passage.split(/\s+/), [passage])
  const currentWord = words[wordIndex] ?? ''
  const hasTypo = typedWord.length > 0 && !currentWord.startsWith(typedWord)
  const accuracy = totalKeys ? Math.round((correctKeys / totalKeys) * 100) : 100
  const wpm = elapsedMs > 0 ? Math.round((correctKeys / 5) / (elapsedMs / 60000)) : 0
  const partialProgress = currentWord ? Math.min(typedWord.length / currentWord.length, 0.9) : 0
  const progress = Math.min((completedWords + partialProgress) / words.length, 1)
  const isLocalWinner = isMultiplayer
    ? raceWinnerId === localPlayer?.id
    : completedWords === words.length
  const characterPose = raceState === 'racing' ? 'running' : raceState === 'finished' ? (isLocalWinner ? 'winning' : 'losing') : 'waiting'
  const localRacePlayer = isMultiplayer
    ? { ...localPlayer, seat: activeSeat, character_id: selectedId, progress, wpm, accuracy, race_state: raceState }
    : null
  const hostRacePlayer = activeSeat === 1 ? localRacePlayer : opponent?.seat === 1 ? opponent : null
  const guestRacePlayer = activeSeat === 2 ? localRacePlayer : opponent?.seat === 2 ? opponent : null
  const canStartRoomRace = !isMultiplayer || (activeSeat === 1 && opponent?.seat === 2)

  useEffect(() => {
    if (!isMultiplayer || localPlayer?.seat !== 2) {
      setPromotedToHost(false)
      return undefined
    }
    if (realtimeStatus !== 'SUBSCRIBED') return undefined
    if (opponent?.seat === 1) {
      setPromotedToHost(false)
      return undefined
    }
    if (opponent?.seat === 2) return undefined

    let timer
    let cancelled = false
    const requestPromotion = async () => {
      const { data, error } = await supabase.functions.invoke('join-room', {
        body: {
          action: 'promote',
          room_code: roomInfo.room.room_code,
          player_id: localPlayer.id,
        },
      })
      if (cancelled) return
      if (!error && data?.player?.seat === 1) {
        setPromotedToHost(true)
        return
      }
      timer = window.setTimeout(requestPromotion, 4000)
    }
    timer = window.setTimeout(requestPromotion, 15000)
    return () => {
      cancelled = true
      window.clearTimeout(timer)
    }
  }, [isMultiplayer, localPlayer?.id, localPlayer?.seat, opponent?.player_id, opponent?.seat, realtimeStatus, roomInfo?.room?.room_code])

  const prepareForStart = useCallback((startsAt, nextPassage, nextTrackTitle) => {
    setPassage(nextPassage || roomInfo?.room?.track_text || getRandomPassage())
    setRaceTrackTitle(nextTrackTitle || roomInfo?.room?.track_title || 'Taman Ceria')
    setWordIndex(0)
    setTypedWord('')
    setCompletedWords(0)
    setCorrectKeys(0)
    setTotalKeys(0)
    setStartTime(null)
    setElapsedMs(0)
    setFeedback('')
    setRaceWinnerId(null)
    setCountdownEndsAt(startsAt)
    setCountdown(Math.max(1, Math.ceil((startsAt - Date.now()) / 1000)))
    setRaceState('countdown')
  }, [roomInfo?.room?.track_text])

  useEffect(() => {
    if (!isMultiplayer || !supabase || !localPlayer?.id) return undefined

    const channel = supabase.channel(`race:${roomInfo.room.room_code}`, {
      config: {
        private: false,
        broadcast: { self: false },
        presence: { key: localPlayer.id },
      },
    })
    channelRef.current = channel

    channel
      .on('presence', { event: 'sync' }, () => {
        const everyone = Object.values(channel.presenceState()).flat()
        const otherPlayer = everyone.find((player) => player.player_id !== localPlayer.id)
        setOpponent(otherPlayer ?? null)
      })
      .on('broadcast', { event: 'player_state' }, ({ payload }) => {
        if (payload?.player_id === localPlayer.id) return
        const activePresence = Object.values(channel.presenceState()).flat()
        if (activePresence.some((player) => player.player_id === payload?.player_id)) setOpponent(payload)
      })
      .on('broadcast', { event: 'race_start' }, ({ payload }) => {
        if (payload?.room_code !== roomInfo.room.room_code) return
        const startsAt = Date.parse(payload.starts_at)
        if (!Number.isFinite(startsAt)) return
        prepareForStart(startsAt, payload.track_text, payload.track_title)
      })
      .on('broadcast', { event: 'race_finished' }, ({ payload }) => {
        if (payload?.room_code !== roomInfo.room.room_code) return
        setRaceWinnerId(payload.winner_id)
        setOpponent({
          player_id: payload.ended_by,
          display_name: payload.ended_by_name,
          seat: payload.ended_by_seat,
          character_id: payload.character_id,
          progress: payload.winner_id === payload.ended_by ? 1 : payload.progress,
          race_state: 'finished',
          wpm: payload.wpm,
          accuracy: payload.accuracy,
        })
        if (payload.winner_id === localPlayer.id) setCompletedWords(payload.word_count ?? words.length)
        setFeedback(payload.reason === 'resign'
          ? (payload.winner_id === localPlayer.id ? `${payload.ended_by_name} menyerah. Kamu menang!` : 'Kamu menyerah. Balapan bisa dimulai lagi oleh Player 1.')
          : `${payload.ended_by_name} lebih dulu mencapai garis akhir!`)
        setRaceState('finished')
      })
      .on('broadcast', { event: 'replay_request' }, ({ payload }) => {
        if (payload?.room_code !== roomInfo.room.room_code || payload?.player_id === localPlayer.id) return
        setReplayRequesterName(payload.display_name || 'Teman')
      })
      .subscribe(async (status) => {
        setRealtimeStatus(status)
        if (status === 'SUBSCRIBED') {
          await channel.track({
            player_id: localPlayer.id,
            display_name: localPlayer.display_name,
            seat: activeSeat,
            character_id: selectedIdRef.current,
          })
        }
      })

    return () => {
      channelRef.current = null
      void supabase.removeChannel(channel)
    }
  }, [isMultiplayer, localPlayer?.display_name, localPlayer?.id, prepareForStart, roomInfo?.room?.room_code])

  useEffect(() => {
    const channel = channelRef.current
    if (!isMultiplayer || !channel || realtimeStatus !== 'SUBSCRIBED') return

    void channel.track({
      player_id: localPlayer.id,
      display_name: localPlayer.display_name,
      seat: activeSeat,
      character_id: selectedId,
    })
  }, [activeSeat, isMultiplayer, localPlayer?.display_name, localPlayer?.id, realtimeStatus, selectedId])

  useEffect(() => {
    if (!isMultiplayer || !supabase) return

    const sendHeartbeat = () => {
      void supabase.functions.invoke('join-room', {
        body: {
          action: 'heartbeat',
          room_code: roomInfo.room.room_code,
          player_id: localPlayer.id,
        },
      })
    }

    sendHeartbeat()
    const timer = window.setInterval(sendHeartbeat, 5000)
    return () => window.clearInterval(timer)
  }, [isMultiplayer, localPlayer?.id, roomInfo?.room?.room_code])

  useEffect(() => {
    const channel = channelRef.current
    if (!isMultiplayer || !channel || realtimeStatus !== 'SUBSCRIBED') return undefined

    const timer = window.setTimeout(() => {
      const payload = {
        player_id: localPlayer.id,
        display_name: localPlayer.display_name,
        seat: activeSeat,
        character_id: selectedId,
        progress,
        wpm,
        accuracy,
        race_state: raceState,
      }
      void channel.send({ type: 'broadcast', event: 'player_state', payload })
      if (raceState === 'setup' || raceState === 'finished') {
        void channel.track({ ...payload, online: true })
      }
    }, 100)

    return () => window.clearTimeout(timer)
  }, [accuracy, activeSeat, isMultiplayer, localPlayer?.display_name, localPlayer?.id, progress, raceState, realtimeStatus, selectedId, wpm])

  useEffect(() => {
    if (!countdownEndsAt || raceState !== 'countdown') return undefined

    const tick = () => {
      const remaining = Math.max(0, Math.ceil((countdownEndsAt - Date.now()) / 1000))
      setCountdown(remaining)
      if (remaining === 0) {
        setStartTime(countdownEndsAt)
        setElapsedMs(Math.max(0, Date.now() - countdownEndsAt))
        setRaceState('racing')
        setCountdownEndsAt(null)
      }
    }

    tick()
    const timer = window.setInterval(tick, 100)
    return () => window.clearInterval(timer)
  }, [countdownEndsAt, raceState])

  useEffect(() => {
    if (raceState !== 'racing' || !startTime) return undefined
    const clock = window.setInterval(() => setElapsedMs(Date.now() - startTime), 200)
    return () => window.clearInterval(clock)
  }, [raceState, startTime])

  useEffect(() => {
    if (raceState === 'racing') inputRef.current?.focus()
  }, [raceState])

  function finishRace(won) {
    if (startTime) setElapsedMs(Date.now() - startTime)
    if (won) {
      setRaceWinnerId(localPlayer?.id ?? null)
      setFeedback('Yeay, semua kata berhasil diketik!')
    } else {
      setRaceWinnerId(isMultiplayer ? opponent?.player_id ?? null : null)
      setFeedback('Balapan dihentikan. Coba lagi kapan saja!')
    }
    if (isMultiplayer) {
      void channelRef.current?.send({
        type: 'broadcast',
        event: 'race_finished',
        payload: {
          room_code: roomInfo.room.room_code,
          winner_id: won ? localPlayer.id : opponent?.player_id ?? null,
          ended_by: localPlayer.id,
          ended_by_name: localPlayer.display_name,
          ended_by_seat: activeSeat,
          character_id: selectedId,
          progress,
          reason: won ? 'finish' : 'resign',
          word_count: words.length,
          wpm,
          accuracy,
        },
      })
    }
    setRaceState('finished')
  }

  function advanceWord() {
    const nextIndex = wordIndex + 1
    setTypedWord('')
    setFeedback('')
    setCompletedWords(nextIndex)
    if (nextIndex >= words.length) {
      finishRace(true)
    } else {
      setWordIndex(nextIndex)
    }
  }

  function handleKeyDown(event) {
    if (raceState !== 'racing') {
      event.preventDefault()
      return
    }
    if (event.key === ' ') {
      event.preventDefault()
      setTotalKeys((value) => value + 1)
      if (typedWord === currentWord) {
        setCorrectKeys((value) => value + 1)
        advanceWord()
      } else {
        setFeedback('Kata belum tepat. Perbaiki dulu sebelum lanjut.')
      }
      return
    }
    if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
      setTotalKeys((value) => value + 1)
      if (event.key === currentWord[typedWord.length]) setCorrectKeys((value) => value + 1)
      setFeedback('')
    }
  }

  function handleInputChange(event) {
    if (raceState !== 'racing') return
    const value = event.target.value
    if (value.includes(' ')) {
      const submittedWord = value.trimEnd()
      setTotalKeys((count) => count + 1)
      if (submittedWord === currentWord) {
        setCorrectKeys((count) => count + 1)
        advanceWord()
      } else {
        setTypedWord(submittedWord)
        setFeedback('Kata belum tepat. Perbaiki dulu sebelum lanjut.')
      }
      return
    }
    if (wordIndex === words.length - 1 && value === currentWord) {
      setTypedWord(value)
      setCompletedWords(words.length)
      finishRace(true)
      return
    }
    setTypedWord(value)
  }

  async function startCountdown() {
    if (isMultiplayer && (activeSeat !== 1 || opponent?.seat !== 2)) return

    setShowCharacterPicker(false)
    let nextPassage = passage
    let nextTrackTitle = raceTrackTitle
    if (raceState === 'finished') {
      setIsPreparingReplay(true)
      try {
        const freshTrack = await getFreshRaceTrack(passage)
        nextPassage = freshTrack.text
        nextTrackTitle = freshTrack.title
      } catch (error) {
        console.error('Gagal mengambil track baru:', error)
        nextPassage = getRandomPassage()
        nextTrackTitle = 'Taman Ceria'
      } finally {
        setIsPreparingReplay(false)
      }
    }
    const startsAt = Date.now() + 5000

    if (isMultiplayer) {
      void channelRef.current?.send({
        type: 'broadcast',
        event: 'race_start',
        payload: {
          room_code: roomInfo.room.room_code,
          starts_at: new Date(startsAt).toISOString(),
          track_text: nextPassage,
          track_title: nextTrackTitle,
        },
      })
    }

    setReplayRequested(false)
    setReplayRequesterName('')
    prepareForStart(startsAt, nextPassage, nextTrackTitle)
  }

  function requestReplay() {
    if (!isMultiplayer || activeSeat !== 2 || replayRequested) return
    setReplayRequested(true)
    void channelRef.current?.send({
      type: 'broadcast',
      event: 'replay_request',
      payload: {
        room_code: roomInfo.room.room_code,
        player_id: localPlayer.id,
        display_name: localPlayer.display_name,
      },
    })
  }

  function handleCharacterSelect(id) {
    if ((raceState !== 'setup' && raceState !== 'finished') || !id) return
    setSelectedId(id)
    setShowCharacterPicker(false)
  }

  function renderPassage() {
    return words.map((word, index) => {
      const isCompleted = index < wordIndex
      const isActive = index === wordIndex && raceState !== 'finished'
      return (
        <span
          className={`race-word${isCompleted ? ' race-word--done' : ''}${isActive ? ' race-word--active' : ''}${isActive && hasTypo ? ' race-word--typo' : ''}`}
          key={`${index}-${word}`}
        >{word}{index < words.length - 1 ? ' ' : ''}</span>
      )
    })
  }

  function renderRaceRunner(player, seat, isLocal) {
    if (!player) {
      return (
        <div className="track-waiting-player" style={{ top: `${seat === 1 ? 57 : 73}%` }}>
          {realtimeStatus === 'SUBSCRIBED' ? 'Menunggu teman bergabung…' : 'Menghubungkan ke room…'}
        </div>
      )
    }

    const character = characters.find((item) => item.id === player.character_id) ?? characters[0]
    const playerProgress = Math.min(Math.max(player.progress ?? 0, 0), 1)
    const pose = player.race_state === 'racing'
      ? 'running'
      : player.race_state === 'finished'
        ? (playerProgress >= 1 ? 'winning' : 'losing')
        : 'waiting'
    const canChoose = isLocal && (raceState === 'setup' || raceState === 'finished')

    return (
      <>
        <div className="track-lane-label" style={{ top: `${seat === 1 ? 57 : 73}%` }}>
          <span>{player.display_name || (isLocal ? 'Kamu' : 'Teman')}</span>
          <small>{seat === 1 ? 'PLAYER 1' : 'PLAYER 2'}</small>
        </div>
        <button
          className={`track-runner track-runner--${character.id} track-runner--${pose}${isLocal ? '' : ' track-runner--opponent'}`}
          type="button"
          onClick={(event) => {
            event.stopPropagation()
            if (canChoose) setShowCharacterPicker((value) => !value)
          }}
          disabled={!canChoose}
          aria-label={isLocal ? `Pilih karakter, saat ini ${character.shortName}` : `${player.display_name}, ${character.shortName}`}
          aria-expanded={isLocal && showCharacterPicker}
          style={{ left: `${18 + playerProgress * 68}%`, top: `${seat === 1 ? 57 : 73}%` }}
        >
          <img src={character.states[pose]} alt="" />
        </button>
      </>
    )
  }

  return (
    <main className="lobby-page">
      <div className="lobby-pixel-corner lobby-pixel-corner--left" aria-hidden="true" />
      <div className="lobby-pixel-corner lobby-pixel-corner--right" aria-hidden="true" />
      <SiteHeader lobby onBack={onBack} />

      <section className="lobby-content">
        <div className="lobby-heading">
          <div>
            <p className="lobby-kicker">PEMBALAPIMOET · LOBBY BALAPAN</p>
            <h1>Siap di garis mulai?</h1>
            <p className="lobby-subtitle">
              {roomInfo
                ? `Halo, ${localPlayer.display_name}! Kamu Player ${activeSeat}. Pilih karaktermu di lintasan.`
                : 'Pilih teman berbulu, lalu selesaikan teks balapan dengan teliti.'}
            </p>
            {roomInfo && (
              <div className={`room-connection${realtimeStatus === 'SUBSCRIBED' ? ' room-connection--connected' : ''}`} aria-live="polite">
                <span className="room-connection-dot" />
                {realtimeStatus !== 'SUBSCRIBED'
                  ? 'Menghubungkan ke room…'
                  : opponent
                    ? `${opponent.display_name} sudah bergabung`
                    : 'Terhubung · Menunggu teman bergabung'}
              </div>
            )}
          </div>
          <div className="race-stats" aria-label="Statistik balapan">
            <div className="stat-pill"><span>WPM</span><strong>{wpm}</strong></div>
            <div className="stat-pill"><span>AKURASI</span><strong>{accuracy}%</strong></div>
          </div>
        </div>

        <section className={`track-panel${raceState === 'racing' ? ' track-panel--racing' : ''}`} aria-label="Lintasan balapan">
          <div className="track-topline">
            <div className="track-name"><span className="track-status-dot" /> {raceTrackTitle} <span className="track-difficulty">{roomInfo ? `Room ${roomInfo.room.room_code}` : 'Santai'}</span></div>
            <div className="track-progress-label">{completedWords} / {words.length} kata</div>
          </div>
          <div
            className="track-stage"
            onClick={(event) => {
              if (!event.target.closest('.track-character-picker') && !event.target.closest('.track-runner')) {
                setShowCharacterPicker(false)
              }
            }}
          >
            <img className="track-background" src={raceTrack} alt="Track balapan taman dengan dua jalur" />
            {isMultiplayer ? (
              <>
                {renderRaceRunner(hostRacePlayer, 1, activeSeat === 1)}
                {renderRaceRunner(guestRacePlayer, 2, activeSeat === 2)}
              </>
            ) : (
              <>
                <div className="track-lane-label">KAMU</div>
                <button
                  className={`track-runner track-runner--${selectedId} track-runner--${characterPose}`}
                  type="button"
                  onClick={(event) => {
                    event.stopPropagation()
                    if (raceState === 'setup' || raceState === 'finished') setShowCharacterPicker((value) => !value)
                  }}
                  disabled={raceState === 'racing' || raceState === 'countdown'}
                  aria-label={`Ganti pembalap. Karakter terpilih: ${currentCharacter.name}`}
                  aria-expanded={showCharacterPicker}
                  style={{ left: `${18 + progress * 68}%` }}
                >
                  <img src={currentCharacter.states[characterPose]} alt="" />
                </button>
              </>
            )}
            {showCharacterPicker && (raceState === 'setup' || raceState === 'finished') && (
              <div className="track-character-picker" role="dialog" aria-label="Pilih pembalap">
                <strong>Pilih pembalap</strong>
                <div className="track-character-options">
                  {characters.map((character) => (
                    <button
                      className={`track-character-option${selectedId === character.id ? ' track-character-option--selected' : ''}`}
                      type="button"
                      key={character.id}
                      onClick={() => handleCharacterSelect(character.id)}
                      aria-pressed={selectedId === character.id}
                    >
                      <img src={character.states.waiting} alt="" />
                      <span>{character.shortName}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
            {raceState === 'countdown' && <div className="countdown-overlay"><span>{countdown}</span><small>Siap-siap!</small></div>}
            {raceState === 'setup' && <div className="track-hint">Klik karaktermu di lintasan untuk mengganti pembalap</div>}
            {raceState === 'finished' && (
              <div className={`race-result race-result--${isLocalWinner ? 'win' : 'loss'}`}>
                <strong>{isLocalWinner ? 'Finish! Kamu menang!' : 'Balapan selesai'}</strong>
                <span>
                  {isLocalWinner
                    ? `Kamu mengetik ${wpm} WPM dengan akurasi ${accuracy}%.`
                    : raceWinnerId && opponent
                      ? `${opponent.display_name} lebih dulu mencapai garis akhir.`
                      : 'Jangan khawatir, ayo coba lagi!'}
                </span>
              </div>
            )}
          </div>
        </section>

        <section className="typing-panel" aria-labelledby="text-heading">
          <div className="typing-panel-heading">
            <div>
              <h2 id="text-heading">Teks balapan</h2>
              <p>Ketik tiap kata dengan benar; kata terakhir langsung menyelesaikan balapan.</p>
            </div>
            <span className="word-count">{words.length} KATA</span>
          </div>
          <div className="race-passage" aria-label="Teks yang harus diketik">{renderPassage()}</div>
          <div className={`typing-input-wrap${hasTypo ? ' typing-input-wrap--error' : ''}${raceState === 'racing' ? ' typing-input-wrap--active' : ''}`}>
            <span className="input-prompt" aria-hidden="true">⌨</span>
            <input
              ref={inputRef}
              className="typing-input"
              value={typedWord}
              onChange={handleInputChange}
              onKeyDown={handleKeyDown}
              onPaste={(event) => event.preventDefault()}
              placeholder={raceState === 'racing' ? `Ketik “${currentWord}” lalu tekan spasi` : 'Tekan “Mulai balapan” untuk mengetik'}
              disabled={raceState !== 'racing'}
              aria-label="Ketik kata yang sedang disorot"
              aria-invalid={hasTypo}
              autoComplete="off"
              autoCapitalize="off"
              spellCheck="false"
            />
            <span className="input-key">SPACE ↵</span>
          </div>
          <div className="typing-feedback-row" aria-live="polite">
            <span className={hasTypo ? 'typing-error-text' : ''}>{feedback || (hasTypo ? 'Ada typo—perbaiki kata ini dulu.' : 'Kata aktif akan disorot saat balapan dimulai.')}</span>
            <span className="elapsed-time">Waktu {Math.floor(elapsedMs / 60000)}:{String(Math.floor((elapsedMs % 60000) / 1000)).padStart(2, '0')}</span>
          </div>
        </section>

        <div className="lobby-actions">
          {roomInfo && <button className="invite-again-button" type="button" onClick={onInviteFriend}>Undang teman</button>}
          {raceState === 'setup' && (!isMultiplayer || activeSeat === 1) && (
            <button className="race-start-button" type="button" onClick={startCountdown} disabled={!canStartRoomRace || realtimeStatus !== 'SUBSCRIBED'}>
              {isMultiplayer && !canStartRoomRace ? 'Menunggu teman…' : 'Mulai balapan'} <span>→</span>
            </button>
          )}
          {raceState === 'setup' && isMultiplayer && activeSeat === 2 && <span className="lobby-note">Menunggu Player 1 memulai balapan.</span>}
          {raceState === 'countdown' && <button className="race-start-button" type="button" disabled>Mulai dalam {countdown}...</button>}
          {raceState === 'racing' && <button className="race-abort-button" type="button" onClick={() => finishRace(false)}>Menyerah</button>}
          {raceState === 'finished' && (!isMultiplayer || activeSeat === 1) && <button className="race-start-button" type="button" onClick={startCountdown} disabled={!canStartRoomRace || isPreparingReplay}>{isPreparingReplay ? 'Menyiapkan track…' : <>Balapan lagi <span>↻</span></>}</button>}
          {raceState === 'finished' && isMultiplayer && activeSeat === 1 && replayRequesterName && <span className="lobby-note">{replayRequesterName} ingin balapan lagi.</span>}
          {raceState === 'finished' && isMultiplayer && activeSeat === 2 && <>
            <button className="invite-again-button" type="button" onClick={requestReplay} disabled={replayRequested}>{replayRequested ? 'Permintaan terkirim' : 'Main lagi'}</button>
            <span className="lobby-note">{replayRequested ? 'Menunggu Player 1 memulai balapan baru.' : 'Player 1 akan memulai balapan baru.'}</span>
          </>}
        </div>
      </section>
    </main>
  )
}

function App() {
  const [screen, setScreen] = useState('home')
  const [nameDialogMode, setNameDialogMode] = useState(null)
  const [joinCode, setJoinCode] = useState('')
  const [displayName, setDisplayName] = useState('')
  const [requestError, setRequestError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [roomInfo, setRoomInfo] = useState(null)
  const [inviteOpen, setInviteOpen] = useState(false)
  const [copyStatus, setCopyStatus] = useState('')
  const [trackFormOpen, setTrackFormOpen] = useState(false)
  const [trackTitle, setTrackTitle] = useState('')
  const [trackLyrics, setTrackLyrics] = useState('')
  const [trackError, setTrackError] = useState('')
  const [trackSaved, setTrackSaved] = useState(false)
  const [isSavingTrack, setIsSavingTrack] = useState(false)
  const lyricWordCount = trackLyrics.trim() ? trackLyrics.trim().split(/\s+/).filter(Boolean).length : 0

  useEffect(() => {
    const codeFromUrl = new URLSearchParams(window.location.search).get('room')
    if (codeFromUrl) {
      setJoinCode(codeFromUrl.toUpperCase())
      setNameDialogMode('join')
    }
  }, [])

  function openCreateRoom() {
    setDisplayName('')
    setRequestError('')
    setNameDialogMode('create')
  }

  function openTrackForm() {
    setTrackTitle('')
    setTrackLyrics('')
    setTrackError('')
    setTrackSaved(false)
    setTrackFormOpen(true)
  }

  async function submitTrack(event) {
    event.preventDefault()
    if (isSavingTrack) return

    const cleanTitle = trackTitle.trim()
    const cleanLyrics = trackLyrics.trim()
    const wordCount = cleanLyrics ? cleanLyrics.split(/\s+/).filter(Boolean).length : 0

    if (cleanTitle.length < 1 || cleanTitle.length > 80) {
      setTrackError('Judul harus terdiri dari 1 sampai 80 karakter.')
      return
    }
    if (cleanLyrics.length < 1 || cleanLyrics.length > 10000) {
      setTrackError('Lirik harus terdiri dari 1 sampai 10.000 karakter.')
      return
    }
    if (wordCount < 50) {
      setTrackError('Teks track terlalu pendek untuk balapan. Tambahkan lirik lagi.')
      return
    }
    if (!isSupabaseConfigured) {
      setTrackError('Supabase belum dikonfigurasi. Isi VITE_SUPABASE_URL dan VITE_SUPABASE_PUBLISHABLE_KEY di .env.local.')
      return
    }

    setIsSavingTrack(true)
    setTrackError('')
    try {
      const { data, error } = await supabase.functions.invoke('create-track', {
        body: { title: cleanTitle, content: cleanLyrics },
      })

      if (error) throw new Error(error.message)
      if (data?.error) throw new Error(data.error)
      if (!data?.track?.id) throw new Error('Track gagal disimpan. Coba lagi.')

      setTrackSaved(true)
    } catch (error) {
      setTrackError(error instanceof Error ? error.message : 'Track gagal disimpan. Coba lagi.')
    } finally {
      setIsSavingTrack(false)
    }
  }

  async function submitPlayerName(event) {
    event.preventDefault()
    if (isSubmitting) return

    const cleanName = displayName.trim()
    if (!cleanName || cleanName.length > 24) {
      setRequestError('Nama harus terdiri dari 1 sampai 24 karakter.')
      return
    }
    if (!isSupabaseConfigured) {
      setRequestError('Supabase belum dikonfigurasi. Isi VITE_SUPABASE_URL dan VITE_SUPABASE_PUBLISHABLE_KEY di .env.local.')
      return
    }

    setIsSubmitting(true)
    setRequestError('')

    try {
      const isCreating = nameDialogMode === 'create'
      const roomCode = isCreating ? '' : joinCode.trim().toUpperCase()
      let returningPlayerId = null
      if (!isCreating) {
        try {
          // sessionStorage is isolated per tab, so two racers testing in the
          // same browser don't accidentally join with the same player ID.
          returningPlayerId = window.sessionStorage.getItem(playerStorageKey(roomCode))
        } catch {
          returningPlayerId = null
        }
      }
      const { data, error } = await supabase.functions.invoke(
        isCreating ? 'create-room' : 'join-room',
        {
          body: isCreating
            ? { display_name: cleanName }
            : { room_code: roomCode, display_name: cleanName, returning_player_id: returningPlayerId },
        },
      )

      if (error) throw new Error(error.message)
      if (data?.error) throw new Error(data.error)
      if (!data?.room?.room_code || !data?.player?.id) {
        throw new Error('Respons server tidak lengkap. Coba lagi.')
      }

      try {
        window.sessionStorage.setItem(playerStorageKey(data.room.room_code), data.player.id)
      } catch {
        // A guest can still join without tab storage; the server assigns a fresh seat.
      }

      setRoomInfo(data)
      setNameDialogMode(null)
      setScreen('lobby')
      setInviteOpen(isCreating)
      setCopyStatus('')
      if (!isCreating) {
        window.history.replaceState({}, '', `${window.location.pathname}${window.location.hash}`)
      }
    } catch (error) {
      setRequestError(error instanceof Error ? error.message : 'Room gagal diproses. Coba lagi.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const inviteUrl = roomInfo
    ? `${window.location.origin}${window.location.pathname}?room=${encodeURIComponent(roomInfo.room.room_code)}`
    : ''

  async function copyInviteUrl() {
    try {
      await navigator.clipboard.writeText(inviteUrl)
      setCopyStatus('Tautan berhasil disalin!')
    } catch {
      setCopyStatus('Clipboard tidak tersedia. Salin tautan secara manual.')
    }
  }

  return (
    <>
      {screen === 'lobby'
        ? <RaceLobby onBack={() => setScreen('home')} roomInfo={roomInfo} onInviteFriend={() => { setInviteOpen(true); setCopyStatus('') }} />
        : <HomePage onCreateRoom={openCreateRoom} onInviteFriend={() => setInviteOpen(true)} onCreateTrack={openTrackForm} hasRoom={Boolean(roomInfo)} />}

      {trackFormOpen && (
        <div className="app-modal-backdrop" role="presentation">
          <section className="app-modal track-modal" role="dialog" aria-modal="true" aria-labelledby="track-modal-title">
            <button className="modal-close-button" type="button" onClick={() => setTrackFormOpen(false)} aria-label="Tutup form track">×</button>
            {trackSaved ? (
              <div className="track-success-state">
                <div className="invite-paw" aria-hidden="true">🎵</div>
                <p className="modal-kicker">TRACK TERSIMPAN</p>
                <h2 id="track-modal-title">Siap masuk lintasan!</h2>
                <p>“{trackTitle.trim()}” berhasil ditambahkan dan dapat dipilih secara acak untuk balapan.</p>
                <button className="modal-primary-button" type="button" onClick={() => setTrackFormOpen(false)}>Selesai</button>
              </div>
            ) : (
              <>
                <p className="modal-kicker">PEMBALAPIMOET · TRACK CUSTOM</p>
                <h2 id="track-modal-title">Buat track dari lirikmu</h2>
                <p>Tambahkan judul dan lirik pilihanmu. Track aktif bisa dipilih secara acak saat room dibuat.</p>
                <form className="track-form" onSubmit={submitTrack}>
                  <label htmlFor="track-title">Judul track</label>
                  <input
                    id="track-title"
                    type="text"
                    value={trackTitle}
                    onChange={(event) => setTrackTitle(event.target.value)}
                    maxLength={80}
                    placeholder="Contoh: Lagu perjalanan sore"
                    required
                  />
                  <div className="track-lyrics-label-row">
                    <label htmlFor="track-lyrics">Lirik atau teks</label>
                    <span className={lyricWordCount < 50 ? 'track-word-count track-word-count--short' : 'track-word-count'}>{lyricWordCount} kata</span>
                  </div>
                  <textarea
                    id="track-lyrics"
                    value={trackLyrics}
                    onChange={(event) => setTrackLyrics(event.target.value)}
                    maxLength={10000}
                    rows={7}
                    placeholder="Tempel teks yang ingin digunakan untuk balapan…"
                    required
                  />
                  <p className="track-form-hint">Gunakan lagu yang kamu miliki atau yang penggunaannya sudah mendapat izin.</p>
                  {trackError && <p className="modal-error" role="alert">{trackError}</p>}
                  <div className="modal-actions">
                    <button className="modal-secondary-button" type="button" onClick={() => setTrackFormOpen(false)} disabled={isSavingTrack}>Batal</button>
                    <button className="modal-primary-button" type="submit" disabled={isSavingTrack}>
                      {isSavingTrack ? 'Menyimpan…' : 'Simpan track'}
                    </button>
                  </div>
                </form>
              </>
            )}
          </section>
        </div>
      )}

      {nameDialogMode && (
        <div className="app-modal-backdrop" role="presentation">
          <section className="app-modal name-modal" role="dialog" aria-modal="true" aria-labelledby="name-modal-title">
            <p className="modal-kicker">PEMBALAPIMOET · BALAPAN BARENG</p>
            <h2 id="name-modal-title">{nameDialogMode === 'create' ? 'Siapa nama pembalapmu?' : 'Gabung ke room balapan'}</h2>
            <p>{nameDialogMode === 'create' ? 'Masukkan nama sebelum kami menyiapkan lintasan untukmu.' : `Masukkan nama untuk bergabung ke room ${joinCode}.`}</p>
            <form onSubmit={submitPlayerName}>
              <label htmlFor="player-name">Nama pemain</label>
              <input
                id="player-name"
                type="text"
                value={displayName}
                onChange={(event) => setDisplayName(event.target.value)}
                maxLength={24}
                autoComplete="nickname"
                autoFocus
                placeholder="Contoh: Mochi si Kucing"
                required
              />
              {requestError && <p className="modal-error" role="alert">{requestError}</p>}
              <div className="modal-actions">
                <button className="modal-secondary-button" type="button" onClick={() => setNameDialogMode(null)} disabled={isSubmitting}>Batal</button>
                <button className="modal-primary-button" type="submit" disabled={isSubmitting}>
                  {isSubmitting ? 'Menyiapkan room…' : nameDialogMode === 'create' ? 'Buat room' : 'Gabung room'}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      {inviteOpen && roomInfo && (
        <div className="app-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setInviteOpen(false) }}>
          <section className="app-modal invite-modal" role="dialog" aria-modal="true" aria-labelledby="invite-modal-title">
            <button className="modal-close-button" type="button" onClick={() => setInviteOpen(false)} aria-label="Tutup undangan">×</button>
            <div className="invite-paw" aria-hidden="true">🐾</div>
            <p className="modal-kicker">ROOM SIAP DIBAGIKAN</p>
            <h2 id="invite-modal-title">Ajak temanmu balapan!</h2>
            <p>Kirim tautan ini ke teman. Mereka akan diminta memasukkan nama sebelum bergabung.</p>
            <div className="invite-code-card">
              <span>KODE ROOM</span>
              <strong>{roomInfo.room.room_code}</strong>
            </div>
            <label className="invite-link-label" htmlFor="invite-link">TAUTAN UNDANGAN</label>
            <div className="invite-link-row">
              <input id="invite-link" value={inviteUrl} readOnly onFocus={(event) => event.target.select()} />
              <button className="modal-primary-button" type="button" onClick={copyInviteUrl}>Salin</button>
            </div>
            <p className="copy-status" aria-live="polite">{copyStatus || 'Temanmu akan masuk ke room yang sama melalui tautan ini.'}</p>
            <button className="modal-secondary-button invite-done-button" type="button" onClick={() => setInviteOpen(false)}>Nanti saja</button>
          </section>
        </div>
      )}
    </>
  )
}

export default App
