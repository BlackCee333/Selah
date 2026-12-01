import { useEffect, useRef, useState } from 'react'
import { Capacitor } from '@capacitor/core'
import { LocalNotifications } from '@capacitor/local-notifications'
import './App.css'

const initialRoutines = [
  { id: 'morning-prayer', title: 'Morning prayer', kind: 'Prayer', time: '07:00', days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], active: true },
  { id: 'daily-reading', title: 'Daily reading', kind: 'Bible reading', time: '07:20', days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], active: true },
  { id: 'evening-prayer', title: 'Evening prayer', kind: 'Prayer', time: '21:00', days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], active: true },
]

const readings = [
  { reference: 'Psalm 23:1–4', text: 'The Lord is my shepherd; I shall not want. He maketh me to lie down in green pastures: he leadeth me beside the still waters. He restoreth my soul: he leadeth me in the paths of righteousness for his name’s sake. Yea, though I walk through the valley of the shadow of death, I will fear no evil: for thou art with me; thy rod and thy staff they comfort me.' },
  { reference: 'Matthew 6:9–13', text: 'After this manner therefore pray ye: Our Father which art in heaven, Hallowed be thy name. Thy kingdom come. Thy will be done in earth, as it is in heaven. Give us this day our daily bread. And forgive us our debts, as we forgive our debtors. And lead us not into temptation, but deliver us from evil.' },
  { reference: 'Philippians 4:6–7', text: 'Be careful for nothing; but in every thing by prayer and supplication with thanksgiving let your requests be made known unto God. And the peace of God, which passeth all understanding, shall keep your hearts and minds through Christ Jesus.' },
]

const encouragements = [
  { text: 'I can do all things through Christ which strengtheneth me.', source: 'Philippians 4:13', kind: 'SCRIPTURE' },
  { text: 'Let us not be weary in well doing: for in due season we shall reap, if we faint not.', source: 'Galatians 6:9', kind: 'SCRIPTURE' },
  { text: 'When thou passest through the waters, I will be with thee.', source: 'Isaiah 43:2', kind: 'SCRIPTURE' },
  { text: 'We are troubled on every side, yet not distressed; cast down, but not destroyed.', source: '2 Corinthians 4:8–9', kind: 'SCRIPTURE' },
  { text: 'They that wait upon the Lord shall renew their strength.', source: 'Isaiah 40:31', kind: 'SCRIPTURE' },
  { text: 'Be strong and of a good courage; be not afraid: for the Lord thy God is with thee.', source: 'Joshua 1:9', kind: 'SCRIPTURE' },
  { text: 'I press toward the mark for the prize of the high calling of God in Christ Jesus.', source: 'Philippians 3:14', kind: 'SCRIPTURE' },
  { text: 'You do not have to have it all figured out to take the next faithful step.', source: 'A gentle reminder', kind: 'KEEP GOING' },
  { text: 'Rest if you need to. Your story is still unfolding, and tomorrow brings another chance.', source: 'A gentle reminder', kind: 'KEEP GOING' },
  { text: 'Small steps taken with faith are still progress. Keep going; you are not alone.', source: 'A gentle reminder', kind: 'KEEP GOING' },
]

const weekdayNames = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
const weekdayCodes = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const storageKeys = {
  routines: 'selah-routines',
  completed: 'selah-completed',
  encouragement: 'selah-encouragement-settings',
  journal: 'selah-prayer-journal',
  bookmarks: 'selah-bookmarks',
  streakReminder: 'selah-streak-reminder-settings',
}
const STREAK_REMINDER_ID_BASE = 1000000000
const STREAK_REMINDER_DAYS = 30
const OLD_TESTAMENT_BOOKS = 39
const BIBLE_BOOKS = [
  { code: 'GEN', name: 'Genesis', order: 1 },
  { code: 'EXO', name: 'Exodus', order: 2 },
  { code: 'LEV', name: 'Leviticus', order: 3 },
  { code: 'NUM', name: 'Numbers', order: 4 },
  { code: 'DEU', name: 'Deuteronomy', order: 5 },
  { code: 'JOS', name: 'Joshua', order: 6 },
  { code: 'JDG', name: 'Judges', order: 7 },
  { code: 'RUT', name: 'Ruth', order: 8 },
  { code: '1SA', name: '1 Samuel', order: 9 },
  { code: '2SA', name: '2 Samuel', order: 10 },
  { code: '1KI', name: '1 Kings', order: 11 },
  { code: '2KI', name: '2 Kings', order: 12 },
  { code: '1CH', name: '1 Chronicles', order: 13 },
  { code: '2CH', name: '2 Chronicles', order: 14 },
  { code: 'EZR', name: 'Ezra', order: 15 },
  { code: 'NEH', name: 'Nehemiah', order: 16 },
  { code: 'EST', name: 'Esther', order: 17 },
  { code: 'JOB', name: 'Job', order: 18 },
  { code: 'PSA', name: 'Psalms', order: 19 },
  { code: 'PRO', name: 'Proverbs', order: 20 },
  { code: 'ECC', name: 'Ecclesiastes', order: 21 },
  { code: 'SNG', name: 'Song of Solomon', order: 22 },
  { code: 'ISA', name: 'Isaiah', order: 23 },
  { code: 'JER', name: 'Jeremiah', order: 24 },
  { code: 'LAM', name: 'Lamentations', order: 25 },
  { code: 'EZK', name: 'Ezekiel', order: 26 },
  { code: 'DAN', name: 'Daniel', order: 27 },
  { code: 'HOS', name: 'Hosea', order: 28 },
  { code: 'JOL', name: 'Joel', order: 29 },
  { code: 'AMO', name: 'Amos', order: 30 },
  { code: 'OBA', name: 'Obadiah', order: 31 },
  { code: 'JON', name: 'Jonah', order: 32 },
  { code: 'MIC', name: 'Micah', order: 33 },
  { code: 'NAM', name: 'Nahum', order: 34 },
  { code: 'HAB', name: 'Habakkuk', order: 35 },
  { code: 'ZEP', name: 'Zephaniah', order: 36 },
  { code: 'HAG', name: 'Haggai', order: 37 },
  { code: 'ZEC', name: 'Zechariah', order: 38 },
  { code: 'MAL', name: 'Malachi', order: 39 },
  { code: 'MAT', name: 'Matthew', order: 40 },
  { code: 'MRK', name: 'Mark', order: 41 },
  { code: 'LUK', name: 'Luke', order: 42 },
  { code: 'JHN', name: 'John', order: 43 },
  { code: 'ACT', name: 'Acts', order: 44 },
  { code: 'ROM', name: 'Romans', order: 45 },
  { code: '1CO', name: '1 Corinthians', order: 46 },
  { code: '2CO', name: '2 Corinthians', order: 47 },
  { code: 'GAL', name: 'Galatians', order: 48 },
  { code: 'EPH', name: 'Ephesians', order: 49 },
  { code: 'PHP', name: 'Philippians', order: 50 },
  { code: 'COL', name: 'Colossians', order: 51 },
  { code: '1TH', name: '1 Thessalonians', order: 52 },
  { code: '2TH', name: '2 Thessalonians', order: 53 },
  { code: '1TI', name: '1 Timothy', order: 54 },
  { code: '2TI', name: '2 Timothy', order: 55 },
  { code: 'TIT', name: 'Titus', order: 56 },
  { code: 'PHM', name: 'Philemon', order: 57 },
  { code: 'HEB', name: 'Hebrews', order: 58 },
  { code: 'JAS', name: 'James', order: 59 },
  { code: '1PE', name: '1 Peter', order: 60 },
  { code: '2PE', name: '2 Peter', order: 61 },
  { code: '1JN', name: '1 John', order: 62 },
  { code: '2JN', name: '2 John', order: 63 },
  { code: '3JN', name: '3 John', order: 64 },
  { code: 'JUD', name: 'Jude', order: 65 },
  { code: 'REV', name: 'Revelation', order: 66 },
]
const BIBLE_TRANSLATIONS = [
  { id: 'web', name: 'World English Bible (WEB)', abbreviation: 'WEB', type: 'bundled', file: '/data/world_english_bible.json', attribution: 'World English Bible (WEB), a public-domain translation.' },
  { id: 'kjv', name: 'King James Version (KJV)', abbreviation: 'KJV', type: 'bundled', file: '/data/king_james_version.json', attribution: 'King James Version (KJV), public domain outside the United Kingdom.' },
  { id: 'asv', name: 'American Standard Version (ASV)', abbreviation: 'ASV', type: 'bundled', file: '/data/american_standard_version.json', attribution: 'American Standard Version (ASV, 1901), a public-domain translation.' },
]

function readStorage(key, fallback) {
  try {
    const stored = window.localStorage.getItem(key)
    return stored ? JSON.parse(stored) : fallback
  } catch (error) {
    console.error(`Unable to read saved ${key} data.`, error)
    return fallback
  }
}

function getLocalDateKey(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function parseLocalDateKey(dateKey) {
  if (typeof dateKey !== 'string') return null
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateKey)
  if (!match) return null
  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
  return getLocalDateKey(date) === dateKey ? date : null
}

function getStreakReminderNotificationId(dateKey) {
  const [year, month, day] = dateKey.split('-').map(Number)
  return STREAK_REMINDER_ID_BASE + Math.floor(Date.UTC(year, month - 1, day) / 86400000)
}

async function syncNativeStreakReminders(settings, completed) {
  const pending = await LocalNotifications.getPending()
  const streakNotifications = pending.notifications.filter((notification) => (
    notification.id >= STREAK_REMINDER_ID_BASE
    && notification.id < STREAK_REMINDER_ID_BASE + 100000
  ))
  if (streakNotifications.length) {
    await LocalNotifications.cancel({ notifications: streakNotifications.map(({ id }) => ({ id })) })
  }
  if (!settings.enabled) return

  const now = new Date()
  const [hours, minutes] = settings.time.split(':').map(Number)
  const notifications = []
  for (let offset = 0; offset < STREAK_REMINDER_DAYS; offset += 1) {
    const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset)
    const dateKey = getLocalDateKey(date)
    if (completed[dateKey]?.reading || completed[dateKey]?.prayer) continue

    const at = new Date(date)
    at.setHours(hours, minutes, 0, 0)
    if (at <= now) continue
    notifications.push({
      id: getStreakReminderNotificationId(dateKey),
      title: 'A gentle reminder',
      body: 'Welcome back—start again today.',
      schedule: { at, allowWhileIdle: true },
    })
  }

  if (!notifications.length) return
  const result = await LocalNotifications.schedule({ notifications })
  if (result.warning) console.warn('Streak reminders were scheduled with reduced timing accuracy.', result.warning)
}

function getActivityDays(completed) {
  if (!completed || typeof completed !== 'object') return []
  return Object.entries(completed)
    .filter(([date, activity]) => /^\d{4}-\d{2}-\d{2}$/.test(date)
      && activity
      && typeof activity === 'object'
      && (Boolean(activity.reading) || Boolean(activity.prayer)))
    .map(([date]) => date)
    .sort()
}

function getCurrentStreak(completed, date) {
  const activeDays = new Set(getActivityDays(completed))
  const cursor = new Date(date.getFullYear(), date.getMonth(), date.getDate())
  if (!activeDays.has(getLocalDateKey(cursor))) cursor.setDate(cursor.getDate() - 1)

  let streak = 0
  while (activeDays.has(getLocalDateKey(cursor))) {
    streak += 1
    cursor.setDate(cursor.getDate() - 1)
  }
  return streak
}

function getStreakThroughDate(completed, date) {
  const activeDays = new Set(getActivityDays(completed))
  const cursor = new Date(date.getFullYear(), date.getMonth(), date.getDate())
  let streak = 0
  while (activeDays.has(getLocalDateKey(cursor))) {
    streak += 1
    cursor.setDate(cursor.getDate() - 1)
  }
  return streak
}

function getLongestStreak(completed) {
  const activeDays = getActivityDays(completed)
  let longest = 0
  let streak = 0
  let previousDate = null

  activeDays.forEach((dateKey) => {
    const date = parseLocalDateKey(dateKey)
    if (!date) return
    const expectedPreviousDate = new Date(date.getTime())
    expectedPreviousDate.setDate(expectedPreviousDate.getDate() - 1)
    const expectedPreviousKey = getLocalDateKey(expectedPreviousDate)
    streak = previousDate === expectedPreviousKey ? streak + 1 : 1
    longest = Math.max(longest, streak)
    previousDate = dateKey
  })
  return longest
}

function getDailyEncouragement(date) {
  const dayOfYear = Math.floor((
    Date.UTC(date.getFullYear(), date.getMonth(), date.getDate())
    - Date.UTC(date.getFullYear(), 0, 0)
  ) / 86400000)
  return encouragements[(dayOfYear - 1) % encouragements.length]
}

function validateBibleData(data) {
  if (!Array.isArray(data) || data.length !== 66 || data[38]?.name !== 'Malachi' || data[39]?.name !== 'Matthew' || data[65]?.name !== 'Revelation') {
    throw new Error('Bible data is incomplete: expected all 66 Old and New Testament books.')
  }
  const chapterCount = data.reduce((total, book) => total + (Array.isArray(book.chapters) ? book.chapters.length : 0), 0)
  const chapters = data.flatMap((book) => Array.isArray(book.chapters) ? book.chapters : [])
  const verses = chapters.flatMap((chapter) => Array.isArray(chapter) ? chapter : [])
  const verseCount = verses.length
  const invalidChapter = chapters.some((chapter) => !Array.isArray(chapter) || chapter.length === 0
    || chapter.some((verse, index) => !Number.isInteger(verse.number) || verse.number < 1
      || (index > 0 && verse.number <= chapter[index - 1].number)
      || typeof verse.text !== 'string'
      || (!verse.text && typeof verse.note !== 'string')))
  if (chapterCount !== 1189 || verseCount < 31000 || invalidChapter) {
    throw new Error('Bible data failed its chapter and verse integrity checks.')
  }
  return data
}

async function showAppNotification(title, body) {
  if ('serviceWorker' in navigator) {
    const registration = await navigator.serviceWorker.getRegistration()
    if (registration && 'showNotification' in registration) {
      await registration.showNotification(title, { body, icon: '/selah-icon.svg', badge: '/selah-icon.svg' })
      return
    }
  }
  if ('Notification' in window) {
    new Notification(title, { body, icon: '/selah-icon.svg' })
    return
  }
  throw new Error('Notifications are not supported in this browser.')
}

function Icon({ name, size = 20 }) {
  const paths = {
    home: <><path d="m3 10 9-7 9 7" /><path d="M5 9v11h14V9M9 20v-6h6v6" /></>,
    book: <><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z" /><path d="M8 7h8M8 11h7" /></>,
    clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
    heart: <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z" />,
    arrow: <><path d="M5 12h14" /><path d="m13 6 6 6-6 6" /></>,
    check: <path d="m5 12 4 4L19 6" />,
    plus: <><path d="M12 5v14" /><path d="M5 12h14" /></>,
    bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" /><path d="M10 21h4" /></>,
    close: <><path d="m18 6-12 12M6 6l12 12" /></>,
    sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" /></>,
    moon: <path d="M20.9 13A9 9 0 0 1 11 3.1 9 9 0 1 0 20.9 13Z" />,
    menu: <><path d="M4 6h16M4 12h16M4 18h16" /></>,
    leaf: <><path d="M20 4c-9 0-15 4-15 11a5 5 0 0 0 5 5c7 0 11-7 10-16Z" /><path d="M4 21c3-5 7-8 12-11" /></>,
  }
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>
}

function App() {
  const [page, setPage] = useState('Today')
  const [currentDate, setCurrentDate] = useState(() => new Date())
  const [bibleData, setBibleData] = useState(null)
  const [bibleLoading, setBibleLoading] = useState(false)
  const [bibleError, setBibleError] = useState('')
  const [selectedTranslationId, setSelectedTranslationId] = useState('web')
  const [testament, setTestament] = useState('Old Testament')
  const [selectedBookIndex, setSelectedBookIndex] = useState(0)
  const [selectedChapterIndex, setSelectedChapterIndex] = useState(0)
  const [bookSearch, setBookSearch] = useState('')
  const bibleRequest = useRef(null)
  const pendingBookmarkVerse = useRef(null)
  const nativeStreakSync = useRef(Promise.resolve())
  const speechQueue = useRef(null)
  const [speechState, setSpeechState] = useState('idle')
  const [routines, setRoutines] = useState(() => readStorage(storageKeys.routines, initialRoutines))
  const [completed, setCompleted] = useState(() => readStorage(storageKeys.completed, {}))
  const [encouragementSettings, setEncouragementSettings] = useState(() => readStorage(storageKeys.encouragement, { enabled: false, time: '09:00' }))
  const [journalEntries, setJournalEntries] = useState(() => readStorage(storageKeys.journal, []))
  const [bookmarks, setBookmarks] = useState(() => readStorage(storageKeys.bookmarks, []))
  const [streakReminderSettings, setStreakReminderSettings] = useState(() => readStorage(storageKeys.streakReminder, { enabled: false, time: '20:00' }))
  const [showRoutineForm, setShowRoutineForm] = useState(false)
  const [remindersEnabled, setRemindersEnabled] = useState(() => (
    typeof window !== 'undefined'
    && 'Notification' in window
    && Notification.permission === 'granted'
  ))
  const [toast, setToast] = useState('')
  const speechSupported = typeof window !== 'undefined'
    && 'speechSynthesis' in window
    && typeof SpeechSynthesisUtterance !== 'undefined'
  const todayKey = getLocalDateKey(currentDate)
  const todayReading = readings[currentDate.getDate() % readings.length]
  const dailyEncouragement = getDailyEncouragement(currentDate)
  const todayExcerpt = todayReading.text.split('. ').slice(0, 2).join('. ').replace(/[.!?]+$/, '')
  const dayIndex = (currentDate.getDay() + 6) % 7
  const todayCode = weekdayCodes[dayIndex]
  const todayName = weekdayNames[dayIndex]
  const todaysRoutines = routines
    .filter((routine) => routine.active && routine.days.includes(todayCode))
    .sort((a, b) => a.time.localeCompare(b.time))
  const readingDone = Boolean(completed[todayKey]?.reading)
  const prayerDone = Boolean(completed[todayKey]?.prayer)
  const selectedTranslation = BIBLE_TRANSLATIONS.find((translation) => translation.id === selectedTranslationId)
  const selectedBook = bibleData?.[selectedBookIndex]
  const selectedChapter = selectedBook?.chapters[selectedChapterIndex]
  const testamentBooks = bibleData
    ? (testament === 'Old Testament' ? bibleData.slice(0, OLD_TESTAMENT_BOOKS) : bibleData.slice(OLD_TESTAMENT_BOOKS))
    : []
  const filteredBooks = testamentBooks.filter((book) => book.name.toLowerCase().includes(bookSearch.trim().toLowerCase()))
  const activityDays = getActivityDays(completed)
  const currentStreak = getCurrentStreak(completed, currentDate)
  const longestStreak = getLongestStreak(completed)
  const yesterday = new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate())
  yesterday.setDate(yesterday.getDate() - 1)
  const yesterdayStreak = getStreakThroughDate(completed, yesterday)
  const totalActiveDays = activityDays.length
  const historyDays = Array.from({ length: 30 }, (_, index) => {
    const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate())
    date.setDate(date.getDate() - index)
    const dateKey = getLocalDateKey(date)
    const activity = completed[dateKey]
    return {
      date,
      dateKey,
      reading: Boolean(activity?.reading),
      prayer: Boolean(activity?.prayer),
      complete: Boolean(activity?.reading || activity?.prayer),
    }
  })
  const weekDays = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate())
    date.setDate(date.getDate() - ((date.getDay() + 6) % 7) + index)
    const dateKey = getLocalDateKey(date)
    return { date, dateKey, complete: activityDays.includes(dateKey) }
  })

  useEffect(() => {
    const interval = window.setInterval(() => {
      setCurrentDate((current) => {
        const next = new Date()
        return getLocalDateKey(current) === getLocalDateKey(next) ? current : next
      })
    }, 30000)
    return () => window.clearInterval(interval)
  }, [])

  useEffect(() => {
    const syncSavedProgress = (event) => {
      if (event.key !== storageKeys.completed) return
      setCompleted(readStorage(storageKeys.completed, {}))
    }
    window.addEventListener('storage', syncSavedProgress)
    return () => window.removeEventListener('storage', syncSavedProgress)
  }, [])

  useEffect(() => {
    try {
      window.localStorage.setItem(storageKeys.routines, JSON.stringify(routines))
    } catch (error) {
      console.error('Unable to save the daily schedule on this device.', error)
    }
  }, [routines])

  useEffect(() => {
    try {
      window.localStorage.setItem(storageKeys.completed, JSON.stringify(completed))
    } catch (error) {
      console.error('Unable to save today’s progress on this device.', error)
    }
  }, [completed])

  useEffect(() => {
    try {
      window.localStorage.setItem(storageKeys.encouragement, JSON.stringify(encouragementSettings))
    } catch (error) {
      console.error('Unable to save daily encouragement settings on this device.', error)
    }
  }, [encouragementSettings])

  useEffect(() => {
    try {
      window.localStorage.setItem(storageKeys.journal, JSON.stringify(journalEntries))
    } catch (error) {
      console.error('Unable to save the prayer journal on this device.', error)
    }
  }, [journalEntries])

  useEffect(() => {
    try {
      window.localStorage.setItem(storageKeys.bookmarks, JSON.stringify(bookmarks))
    } catch (error) {
      console.error('Unable to save Bible bookmarks on this device.', error)
    }
  }, [bookmarks])

  useEffect(() => {
    try {
      window.localStorage.setItem(storageKeys.streakReminder, JSON.stringify(streakReminderSettings))
    } catch (error) {
      console.error('Unable to save streak reminder settings on this device.', error)
    }
  }, [streakReminderSettings])

  useEffect(() => {
    if (!toast) return undefined
    const timeout = window.setTimeout(() => setToast(''), 2800)
    return () => window.clearTimeout(timeout)
  }, [toast])

  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return undefined

    nativeStreakSync.current = nativeStreakSync.current
      .catch((error) => console.error('A previous native reminder update failed.', error))
      .then(() => syncNativeStreakReminders(streakReminderSettings, completed))
      .catch((error) => {
        console.error('Unable to update native background reminders.', error)
        setToast('Background reminders could not be updated. Check notification settings.')
      })
    return undefined
  }, [streakReminderSettings, completed, todayKey])

  useEffect(() => {
    const pending = pendingBookmarkVerse.current
    if (page !== 'Bible' || !bibleData || !pending
      || selectedBook?.name !== pending.book
      || selectedChapterIndex + 1 !== pending.chapter) return
    document.getElementById(`bible-verse-${pending.verse}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    pendingBookmarkVerse.current = null
  }, [page, bibleData, selectedBook, selectedChapterIndex])

  useEffect(() => {
    if (!remindersEnabled || !('Notification' in window) || Notification.permission !== 'granted') return undefined
    const remind = () => {
      const currentTime = new Date()
      const time = `${String(currentTime.getHours()).padStart(2, '0')}:${String(currentTime.getMinutes()).padStart(2, '0')}`
      todaysRoutines.filter((routine) => routine.time <= time).forEach((due) => {
        const reminderKey = `selah-reminded-${todayKey}-${due.id}`
        try {
          if (window.localStorage.getItem(reminderKey)) return
          window.localStorage.setItem(reminderKey, 'true')
        } catch (error) {
          console.error('Unable to check whether a scheduled reminder was already sent.', error)
          setToast('A scheduled reminder could not be saved on this device.')
          return
        }
        void showAppNotification(due.title, due.kind === 'Prayer' ? 'Take a quiet moment to pray.' : `Your reading today: ${todayReading.reference}`)
          .catch((error) => {
            console.error('Unable to show a scheduled reminder.', error)
            try {
              window.localStorage.removeItem(reminderKey)
            } catch (storageError) {
              console.error('Unable to reset the scheduled reminder state.', storageError)
            }
            setToast('A scheduled reminder could not be shown.')
          })
      })
    }
    remind()
    const interval = window.setInterval(remind, 30000)
    return () => window.clearInterval(interval)
  }, [remindersEnabled, todaysRoutines, todayKey, todayReading.reference])

  useEffect(() => {
    if (!encouragementSettings.enabled || !('Notification' in window) || Notification.permission !== 'granted') return undefined
    const sendDailyEncouragement = () => {
      const currentTime = new Date()
      const time = `${String(currentTime.getHours()).padStart(2, '0')}:${String(currentTime.getMinutes()).padStart(2, '0')}`
      if (time < encouragementSettings.time) return

      const notificationKey = `selah-encouragement-sent-${todayKey}`
      try {
        if (window.localStorage.getItem(notificationKey)) return
        window.localStorage.setItem(notificationKey, 'true')
      } catch (error) {
        console.error('Unable to check whether today’s encouragement was already sent.', error)
        setToast('Daily encouragement could not be scheduled on this device.')
        return
      }
      void showAppNotification('A little encouragement for today', `“${dailyEncouragement.text}” — ${dailyEncouragement.source}`)
        .catch((error) => {
          console.error('Unable to show today’s encouragement notification.', error)
          try {
            window.localStorage.removeItem(notificationKey)
          } catch (storageError) {
            console.error('Unable to reset the daily encouragement notification state.', storageError)
          }
          setToast('The daily encouragement notification could not be shown.')
        })
    }

    sendDailyEncouragement()
    const interval = window.setInterval(sendDailyEncouragement, 30000)
    return () => window.clearInterval(interval)
  }, [encouragementSettings.enabled, encouragementSettings.time, todayKey, dailyEncouragement])

  useEffect(() => {
    if (Capacitor.isNativePlatform() || !streakReminderSettings.enabled || !('Notification' in window) || Notification.permission !== 'granted') return undefined

    const sendStreakReminder = () => {
      const currentTime = new Date()
      const time = `${String(currentTime.getHours()).padStart(2, '0')}:${String(currentTime.getMinutes()).padStart(2, '0')}`
      if (time < streakReminderSettings.time || completed[todayKey]?.reading || completed[todayKey]?.prayer) return

      const notificationKey = `selah-streak-reminder-sent-${todayKey}`
      try {
        if (window.localStorage.getItem(notificationKey)) return
        window.localStorage.setItem(notificationKey, 'true')
      } catch (error) {
        console.error('Unable to check whether today’s streak reminder was already sent.', error)
        setToast('The streak reminder could not be scheduled on this device.')
        return
      }

      void showAppNotification('A gentle reminder', 'Welcome back—start again today.')
        .catch((error) => {
          console.error('Unable to show today’s streak reminder.', error)
          try {
            window.localStorage.removeItem(notificationKey)
          } catch (storageError) {
            console.error('Unable to reset the streak reminder state.', storageError)
          }
          setToast('The streak reminder could not be shown.')
        })
    }

    sendStreakReminder()
    const interval = window.setInterval(sendStreakReminder, 30000)
    return () => window.clearInterval(interval)
  }, [streakReminderSettings.enabled, streakReminderSettings.time, completed, todayKey])

  function markComplete(type) {
    setCompleted((current) => ({ ...current, [todayKey]: { ...current[todayKey], [type]: !current[todayKey]?.[type] } }))
  }

  function addJournalEntry(event) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    const prayer = String(formData.get('prayer')).trim()
    const scripture = String(formData.get('scripture')).trim()
    if (!prayer) return
    setJournalEntries((current) => [{
      id: `${Date.now()}`,
      date: todayKey,
      prayer,
      scripture,
    }, ...current])
    event.currentTarget.reset()
    setToast('Your reflection has been saved on this device.')
  }

  function toggleBookmark(verse) {
    if (!selectedBook) return
    const id = `${selectedTranslationId}-${selectedBook.name}-${selectedChapterIndex + 1}-${verse.number}`
    setBookmarks((current) => current.some((bookmark) => bookmark.id === id)
      ? current.filter((bookmark) => bookmark.id !== id)
      : [{
          id,
          book: selectedBook.name,
          chapter: selectedChapterIndex + 1,
          verse: verse.number,
          text: verse.text,
          translation: selectedTranslation.abbreviation,
        }, ...current])
    setToast(bookmarks.some((bookmark) => bookmark.id === id) ? 'Verse removed from your bookmarks.' : 'Verse saved to your bookmarks.')
  }

  function openBookmark(bookmark) {
    const bookIndex = BIBLE_BOOKS.findIndex((book) => book.name === bookmark.book)
    if (bookIndex < 0) return
    const translation = BIBLE_TRANSLATIONS.find((item) => item.abbreviation === bookmark.translation)
    const translationId = translation?.id ?? selectedTranslationId
    const translationChanged = translationId !== selectedTranslationId
    stopReading()
    if (translationChanged) {
      setSelectedTranslationId(translationId)
      setBibleData(null)
      setBibleError('')
    }
    setTestament(bookIndex < OLD_TESTAMENT_BOOKS ? 'Old Testament' : 'New Testament')
    setSelectedBookIndex(bookIndex)
    setSelectedChapterIndex(Math.max(0, bookmark.chapter - 1))
    setBookSearch('')
    pendingBookmarkVerse.current = bookmark
    setPage('Bible')
    if (!bibleData || translationChanged) void loadBible(translationId)
  }

  function speakNextVerse() {
    const queue = speechQueue.current
    if (!queue) return
    if (queue.index >= queue.verses.length) {
      speechQueue.current = null
      setSpeechState('idle')
      return
    }

    const utterance = new SpeechSynthesisUtterance(queue.verses[queue.index])
    utterance.onend = () => {
      if (speechQueue.current !== queue) return
      queue.index += 1
      speakNextVerse()
    }
    utterance.onerror = (event) => {
      if (speechQueue.current !== queue || event.error === 'canceled' || event.error === 'interrupted') return
      console.error('Unable to read the Bible passage aloud.', event.error)
      speechQueue.current = null
      setSpeechState('idle')
      setToast('The passage could not be read aloud by this device.')
    }
    window.speechSynthesis.speak(utterance)
  }

  function startReading() {
    if (!speechSupported) {
      setToast('Text-to-speech is not supported by this browser.')
      return
    }
    if (!selectedChapter) return

    window.speechSynthesis.cancel()
    speechQueue.current = {
      verses: selectedChapter.filter((verse) => verse.text).map((verse) => `${verse.number}. ${verse.text}`),
      index: 0,
    }
    setSpeechState('speaking')
    speakNextVerse()
  }

  function pauseOrResumeReading() {
    if (speechState === 'speaking') {
      window.speechSynthesis.pause()
      setSpeechState('paused')
    } else if (speechState === 'paused') {
      window.speechSynthesis.resume()
      setSpeechState('speaking')
    }
  }

  function stopReading() {
    if ('speechSynthesis' in window) window.speechSynthesis.cancel()
    speechQueue.current = null
    setSpeechState('idle')
  }

  useEffect(() => () => {
    if ('speechSynthesis' in window) window.speechSynthesis.cancel()
    speechQueue.current = null
  }, [])

  async function loadBible(translationId) {
    if (bibleRequest.current?.translationId === translationId) return bibleRequest.current.promise
    setBibleLoading(true)
    setBibleError('')
    let request = null
    try {
      const translation = BIBLE_TRANSLATIONS.find((item) => item.id === translationId)
      if (!translation) throw new Error(`Unknown Bible translation: ${translationId}`)
      request = fetch(translation.file)
        .then((response) => {
          if (!response.ok) throw new Error(`Bible data request failed (${response.status}).`)
          return response.json()
        })
        .then(validateBibleData)
      bibleRequest.current = { translationId, promise: request }
      const data = await request
      if (bibleRequest.current?.promise === request) setBibleData(data)
    } catch (error) {
      console.error('Unable to load the complete offline Bible.', error)
      if ((request && bibleRequest.current?.promise === request) || (!request && !bibleRequest.current)) {
        setBibleError('The Bible could not be loaded. Check that the app files are available, then try again.')
      }
    } finally {
      if ((request && bibleRequest.current?.promise === request) || (!request && !bibleRequest.current)) {
        bibleRequest.current = null
        setBibleLoading(false)
      }
    }
  }

  async function openBible() {
    stopReading()
    setPage('Bible')
    if (bibleData || bibleRequest.current) return
    await loadBible(selectedTranslationId)
  }

  function changeBibleTranslation(event) {
    const translationId = event.currentTarget.value
    if (translationId === selectedTranslationId) return
    stopReading()
    setSelectedTranslationId(translationId)
    setBibleData(null)
    setBibleError('')
    setSelectedBookIndex(testament === 'Old Testament' ? 0 : OLD_TESTAMENT_BOOKS)
    setSelectedChapterIndex(0)
    void loadBible(translationId)
  }

  function navigateTo(pageName) {
    if (pageName === 'Bible') {
      void openBible()
      return
    }
    stopReading()
    setPage(pageName)
  }

  function navigateChapter(direction) {
    if (!bibleData || !selectedBook) return
    const nextChapterIndex = selectedChapterIndex + direction
    if (nextChapterIndex >= 0 && nextChapterIndex < selectedBook.chapters.length) {
      stopReading()
      setSelectedChapterIndex(nextChapterIndex)
      return
    }
    const nextBookIndex = selectedBookIndex + direction
    if (nextBookIndex < 0 || nextBookIndex >= bibleData.length) return
    stopReading()
    setSelectedBookIndex(nextBookIndex)
    setSelectedChapterIndex(direction > 0 ? 0 : bibleData[nextBookIndex].chapters.length - 1)
    setTestament(nextBookIndex < OLD_TESTAMENT_BOOKS ? 'Old Testament' : 'New Testament')
    setBookSearch('')
  }

  function updateRoutine(id, changes) {
    setRoutines((current) => current.map((routine) => routine.id === id ? { ...routine, ...changes } : routine))
  }

  async function enableReminders() {
    if (!('Notification' in window)) {
      setToast('Notifications are not supported in this browser.')
      return
    }
    try {
      const permission = await Notification.requestPermission()
      if (permission === 'granted') {
        setRemindersEnabled(true)
        setToast('Reminders are on while Selah is open.')
      } else {
        setToast('Notifications are blocked. You can enable them in browser settings.')
      }
    } catch (error) {
      console.error('Unable to request notification permission.', error)
      setToast('Notifications could not be enabled. Check your browser settings.')
    }
  }

  async function enableDailyEncouragement() {
    if (!('Notification' in window)) {
      setToast('Notifications are not supported in this browser.')
      return
    }
    try {
      const permission = Notification.permission === 'granted'
        ? 'granted'
        : await Notification.requestPermission()
      if (permission === 'granted') {
        setEncouragementSettings((current) => ({ ...current, enabled: true }))
        setToast('Daily encouragement is on while Selah is open.')
      } else {
        setEncouragementSettings((current) => ({ ...current, enabled: false }))
        setToast('Notifications are blocked. You can enable them in browser settings.')
      }
    } catch (error) {
      console.error('Unable to enable daily encouragement notifications.', error)
      setToast('Notifications could not be enabled. Check your browser settings.')
    }
  }

  async function enableStreakReminder() {
    if (Capacitor.isNativePlatform()) {
      try {
        const currentPermission = await LocalNotifications.checkPermissions()
        const permission = currentPermission.display === 'granted'
          ? currentPermission
          : await LocalNotifications.requestPermissions()
        if (permission.display === 'granted') {
          setStreakReminderSettings((current) => ({ ...current, enabled: true }))
          setToast('Background reminders are scheduled on this device.')
        } else {
          setStreakReminderSettings((current) => ({ ...current, enabled: false }))
          setToast('Notifications are blocked. You can enable them in device settings.')
        }
      } catch (error) {
        console.error('Unable to enable native streak reminders.', error)
        setToast('Notifications could not be enabled. Check your device settings.')
      }
      return
    }

    if (!('Notification' in window)) {
      setToast('Notifications are not supported in this browser.')
      return
    }
    try {
      const permission = Notification.permission === 'granted'
        ? 'granted'
        : await Notification.requestPermission()
      if (permission === 'granted') {
        setStreakReminderSettings((current) => ({ ...current, enabled: true }))
        setToast('Gentle streak reminders are on while Selah is open.')
      } else {
        setStreakReminderSettings((current) => ({ ...current, enabled: false }))
        setToast('Notifications are blocked. You can enable them in browser settings.')
      }
    } catch (error) {
      console.error('Unable to enable streak reminder notifications.', error)
      setToast('Notifications could not be enabled. Check your browser settings.')
    }
  }

  async function sendTestEncouragement() {
    if (!('Notification' in window)) {
      setToast('Notifications are not supported in this browser.')
      return
    }
    try {
      const permission = Notification.permission === 'granted'
        ? 'granted'
        : await Notification.requestPermission()
      if (permission !== 'granted') {
        setToast('Notifications are blocked. You can enable them in browser settings.')
        return
      }
      setEncouragementSettings((current) => ({ ...current, enabled: true }))
      await showAppNotification('A little encouragement for today', `“${dailyEncouragement.text}” — ${dailyEncouragement.source}`)
      setToast('A preview of today’s encouragement was sent.')
    } catch (error) {
      console.error('Unable to send a preview encouragement notification.', error)
      setToast('The notification could not be sent. Check your browser settings.')
    }
  }

  function addRoutine(event) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    const title = String(formData.get('title')).trim()
    if (!title) return
    setRoutines((current) => [...current, {
      id: `${Date.now()}`,
      title,
      kind: String(formData.get('kind')),
      time: String(formData.get('time')),
      days: formData.getAll('days'),
      active: true,
    }])
    setShowRoutineForm(false)
    setToast('Your new rhythm has been saved.')
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#" onClick={(event) => { event.preventDefault(); navigateTo('Today') }}>
          <span className="brand-mark"><Icon name="leaf" size={22} /></span>
          <span>selah<span className="brand-period">.</span><small> a quieter daily rhythm</small></span>
        </a>
        <div className="nav-label">YOUR SPACE</div>
        <nav className="main-nav" aria-label="Main navigation">
          {[['Today', 'home'], ['Bible', 'book'], ['Prayer journal', 'heart'], ['Bookmarks', 'book'], ['Progress', 'check'], ['My rhythms', 'clock']].map(([label, icon]) => (
            <button key={label} className={`nav-item ${page === label ? 'selected' : ''}`} onClick={() => navigateTo(label)}>
              <Icon name={icon} size={19} /> <span>{label}</span>
              {label === 'My rhythms' && <span className="nav-count">{routines.length}</span>}
            </button>
          ))}
        </nav>
        <div className="sidebar-spacer" />
        <div className="offline-card">
          <span className="offline-dot" />
          <div><strong>Here, even offline</strong><small>Your rhythms stay on this device.</small></div>
        </div>
        <div className="sidebar-footer">A little space for what matters.</div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="mobile-brand"><span className="brand-mark"><Icon name="leaf" size={19} /></span> selah<span className="brand-period">.</span></div>
          <div className="topbar-date"><Icon name="sun" size={17} /> {todayName}, {currentDate.toLocaleDateString(undefined, { month: 'long', day: 'numeric' })}</div>
          <button className={`icon-button ${remindersEnabled ? 'is-enabled' : ''}`} onClick={enableReminders} aria-label={remindersEnabled ? 'Reminders enabled' : 'Enable reminders'} title={remindersEnabled ? 'Reminders enabled' : 'Enable reminders'}><Icon name="bell" size={19} /></button>
        </header>

        {page === 'Today' && (
          <div className="page-wrap">
            <section className="welcome-row">
              <div><span className="eyebrow">A MOMENT TO EXHALE</span><h1>Make room for <em>today.</em></h1><p>A little time with God can change the shape of your whole day.</p></div>
              <div className="streak-pill"><span>✦</span> {currentStreak} day{currentStreak === 1 ? '' : 's'} in your rhythm</div>
            </section>

            <section className="hero-card">
              <div className="hero-copy">
                <span className="hero-kicker"><Icon name="sun" size={15} /> TODAY’S WORD</span>
                <div className="scripture-reference">{todayReading.reference}</div>
                <p className="hero-verse">“{todayExcerpt}.”</p>
                <div className="hero-actions">
                  <button className="button button-light" onClick={() => { void openBible() }}>Spend time in the Word <Icon name="arrow" size={17} /></button>
                  <span className="translation-note">King James Version</span>
                </div>
              </div>
              <div className="hero-art" aria-hidden="true"><div className="sun-disc" /><div className="hill hill-back" /><div className="hill hill-front" /><div className="hero-stem" /><div className="hero-leaf leaf-one" /><div className="hero-leaf leaf-two" /></div>
              <span className="hero-verse-number">01 <i /> 03</span>
            </section>

            <section className="daily-grid">
              <div className="section-main">
                <div className="section-heading"><div><span className="eyebrow">YOUR DAILY RHYTHM</span><h2>Small moments, <em>held close.</em></h2></div><button className="text-button" onClick={() => setPage('My rhythms')}>Edit schedule <Icon name="arrow" size={16} /></button></div>
                <div className="schedule-list">
                  {todaysRoutines.length === 0 && <div className="empty-state">A little room in your day. Add a rhythm to begin.</div>}
                  {todaysRoutines.map((routine, index) => (
                    <div className="schedule-item" key={routine.id}>
                      <div className={`schedule-icon ${routine.kind === 'Prayer' ? 'prayer-icon' : 'reading-icon'}`}><Icon name={routine.kind === 'Prayer' ? 'heart' : 'book'} size={18} /></div>
                      <div className="schedule-detail"><strong>{routine.title}</strong><span>{routine.kind} · {index === 0 ? 'A gentle start' : routine.kind === 'Prayer' ? 'Find a quiet moment' : 'A moment in the Word'}</span></div>
                      <div className="schedule-time">{formatTime(routine.time)}</div>
                      <span className="schedule-dot" />
                    </div>
                  ))}
                </div>
                <button className="add-rhythm-button" onClick={() => setShowRoutineForm(true)}><span><Icon name="plus" size={16} /></span> Add a moment to your day</button>
              </div>
              <div className="side-column">
                <div className="progress-card">
                  <div className="section-heading compact"><div><span className="eyebrow">A LITTLE PROGRESS</span><h2>Today, gently.</h2></div><span className="progress-spark">✳</span></div>
                  <div className="progress-track"><span style={{ width: `${(Number(readingDone) + Number(prayerDone)) * 50}%` }} /></div>
                  <div className="progress-caption">{Number(readingDone) + Number(prayerDone)} of 2 moments complete</div>
                  <button className={`check-row ${readingDone ? 'checked' : ''}`} onClick={() => markComplete('reading')}><span className="check-box"><Icon name="check" size={13} /></span><span>Read today’s passage</span><small>~ 5 min</small></button>
                  <button className={`check-row ${prayerDone ? 'checked' : ''}`} onClick={() => markComplete('prayer')}><span className="check-box"><Icon name="check" size={13} /></span><span>Make space to pray</span><small>~ 3 min</small></button>
                </div>
                <div className="prompt-card"><div className="prompt-icon"><Icon name="heart" size={17} /></div><span className="eyebrow">A PRAYER TO CARRY</span><p>“Be still, and know that I am God.”</p><span className="prompt-ref">PSALM 46:10</span></div>
                <div className="encouragement-card">
                  <div className="encouragement-heading"><span className="encouragement-mark"><Icon name="leaf" size={17} /></span><span className="eyebrow">A LITTLE ENCOURAGEMENT</span></div>
                  <p>“{dailyEncouragement.text}”</p>
                  <span className="encouragement-source">{dailyEncouragement.source}</span>
                  <button className="text-button" onClick={() => setPage('My rhythms')}>Get a daily reminder <Icon name="arrow" size={15} /></button>
                </div>
              </div>
            </section>
          </div>
        )}

        {page === 'Bible' && (
          <div className="page-wrap bible-page">
            <div className="bible-page-heading">
              <div className="bible-heading-topline">
                <span className="eyebrow">THE HOLY BIBLE · {selectedTranslation.name.toUpperCase()}</span>
                <label className="translation-select"><span>VERSION</span><select aria-label="Bible translation" value={selectedTranslationId} onChange={changeBibleTranslation} disabled={bibleLoading}>{BIBLE_TRANSLATIONS.map((translation) => <option key={translation.id} value={translation.id}>{translation.name}</option>)}</select></label>
              </div>
              <h1>Read the <em>Word.</em></h1><p>All 66 books of the Old and New Testaments, ready to explore offline.</p>
            </div>
            {bibleLoading && <div className="bible-state" role="status"><span className="loading-spinner" /> Preparing the complete Bible for reading…</div>}
            {bibleError && <div className="bible-error" role="alert"><p>{bibleError}</p><button className="button button-primary" onClick={() => { void openBible() }}>Try again</button></div>}
            {bibleData && (
              <div className="bible-reader">
                <aside className="book-browser">
                  <div className="testament-tabs" aria-label="Choose testament">
                    {['Old Testament', 'New Testament'].map((name) => <button key={name} className={testament === name ? 'active' : ''} onClick={() => {
                      stopReading()
                      setTestament(name)
                      setBookSearch('')
                      if (name === 'New Testament' && selectedBookIndex < OLD_TESTAMENT_BOOKS) {
                        setSelectedBookIndex(OLD_TESTAMENT_BOOKS)
                        setSelectedChapterIndex(0)
                      } else if (name === 'Old Testament' && selectedBookIndex >= OLD_TESTAMENT_BOOKS) {
                        setSelectedBookIndex(0)
                        setSelectedChapterIndex(0)
                      }
                    }}>{name}<small>{name === 'Old Testament' ? 39 : 27} books</small></button>)}
                  </div>
                  <label className="book-search"><span className="search-icon">⌕</span><input type="search" aria-label="Search books" placeholder="Find a book" value={bookSearch} onChange={(event) => setBookSearch(event.target.value)} /></label>
                  <div className="book-list" aria-label={`${testament} books`}>
                    {filteredBooks.map((book) => {
                      const index = bibleData.indexOf(book)
                      return <button key={book.name} className={`book-option ${selectedBookIndex === index ? 'selected' : ''}`} onClick={() => { stopReading(); setSelectedBookIndex(index); setSelectedChapterIndex(0) }}>{book.name}<span>{book.chapters.length}</span></button>
                    })}
                    {filteredBooks.length === 0 && <p className="book-empty">No books match that search.</p>}
                  </div>
                </aside>
                {selectedBook && selectedChapter && (
                  <section className="chapter-reader" aria-labelledby="chapter-title">
                    <div className="chapter-heading">
                      <div><span className="eyebrow">{selectedBookIndex < OLD_TESTAMENT_BOOKS ? 'OLD TESTAMENT' : 'NEW TESTAMENT'}</span><h2 id="chapter-title">{selectedBook.name} <em>{selectedChapterIndex + 1}</em></h2></div>
                      <span className="translation-badge">{selectedTranslation.abbreviation}</span>
                    </div>
                    <div className="chapter-picker-wrap"><span>CHAPTER</span><div className="chapter-picker">{selectedBook.chapters.map((_, index) => <button key={index} aria-label={`Chapter ${index + 1}`} aria-current={selectedChapterIndex === index ? 'page' : undefined} className={selectedChapterIndex === index ? 'active' : ''} onClick={() => { stopReading(); setSelectedChapterIndex(index) }}>{index + 1}</button>)}</div></div>
                    <div className="speech-controls" aria-label="Passage audio controls">
                      <button className="button button-outline" onClick={startReading} disabled={!speechSupported || speechState !== 'idle'}>▶ Read chapter</button>
                      <button className="button button-outline" onClick={pauseOrResumeReading} disabled={!speechSupported || speechState === 'idle'}>{speechState === 'paused' ? 'Resume' : 'Pause'}</button>
                      <button className="button button-outline" onClick={stopReading} disabled={speechState === 'idle'}>Stop</button>
                      <span role="status" aria-live="polite">
                        {!speechSupported ? 'Text-to-speech is not available in this browser.' : speechState === 'speaking' ? 'Reading this chapter aloud…' : speechState === 'paused' ? 'Reading paused.' : 'Uses your device’s available voice.'}
                      </span>
                    </div>
                    <article className="chapter-text">
                      {selectedChapter.map((verse) => {
                        const bookmarkId = `${selectedTranslationId}-${selectedBook.name}-${selectedChapterIndex + 1}-${verse.number}`
                        const isBookmarked = bookmarks.some((bookmark) => bookmark.id === bookmarkId)
                        return <div className={`bible-verse-row ${verse.text ? '' : 'verse-variant'}`} key={`${selectedBook.name}-${selectedChapterIndex}-${verse.number}`}>
                          <p className="bible-verse" id={`bible-verse-${verse.number}`}><sup>{verse.number}</sup>{verse.text || <span>The {selectedTranslation.abbreviation} omits this verse from its main text. {verse.note}</span>}</p>
                          {verse.text && <button className={`verse-bookmark ${isBookmarked ? 'saved' : ''}`} aria-label={`${isBookmarked ? 'Remove bookmark for' : 'Bookmark'} ${selectedBook.name} ${selectedChapterIndex + 1}:${verse.number}`} aria-pressed={isBookmarked} onClick={() => toggleBookmark(verse)}><Icon name="heart" size={15} /></button>}
                        </div>
                      })}
                    </article>
                    <div className="chapter-navigation"><button className="button button-outline" disabled={selectedBookIndex === 0 && selectedChapterIndex === 0} onClick={() => navigateChapter(-1)}>← Previous</button><span>{selectedBook.name} {selectedChapterIndex + 1} of {selectedBook.chapters.length}</span><button className="button button-outline" disabled={selectedBookIndex === bibleData.length - 1 && selectedChapterIndex === selectedBook.chapters.length - 1} onClick={() => navigateChapter(1)}>Next →</button></div>
                  </section>
                )}
              </div>
            )}
            {bibleData && <div className="reading-note bible-attribution"><Icon name="leaf" size={19} /><p>{selectedTranslation.attribution} The text is bundled with Selah for offline reading.</p></div>}
          </div>
        )}

        {page === 'Prayer journal' && (
          <div className="page-wrap subpage">
            <div className="page-title-row"><div><span className="eyebrow">A QUIET PLACE TO REFLECT</span><h1>Your prayer <em>journal.</em></h1><p>Your prayers and reflections stay private on this device.</p></div></div>
            <form className="journal-form" onSubmit={addJournalEntry}>
              <label className="form-label">A prayer or reflection<textarea name="prayer" placeholder="Write what is on your heart…" required maxLength={3000} rows={5} /></label>
              <label className="form-label">Scripture reference <span className="optional-label">Optional</span><input name="scripture" placeholder="e.g. Psalm 23:1" maxLength={80} /></label>
              <button className="button button-primary" type="submit">Save reflection <Icon name="arrow" size={16} /></button>
            </form>
            <section className="journal-list" aria-label="Saved journal entries">
              <div className="section-heading"><div><span className="eyebrow">YOUR NOTES</span><h2>Held close.</h2></div><span className="local-tag"><span className="offline-dot" /> SAVED ON DEVICE</span></div>
              {journalEntries.length === 0 && <div className="empty-state">Your journal is ready whenever you are.</div>}
              {journalEntries.map((entry) => (
                <article className="journal-entry" key={entry.id}>
                  <div className="journal-entry-heading"><time dateTime={entry.date}>{new Date(`${entry.date}T12:00:00`).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' })}</time><button className="remove-button" aria-label="Delete journal entry" onClick={() => setJournalEntries((current) => current.filter((item) => item.id !== entry.id))}><Icon name="close" size={17} /></button></div>
                  {entry.scripture && <span className="journal-scripture">{entry.scripture}</span>}
                  <p>{entry.prayer}</p>
                </article>
              ))}
            </section>
          </div>
        )}

        {page === 'Bookmarks' && (
          <div className="page-wrap subpage">
            <div className="page-title-row"><div><span className="eyebrow">VERSES TO RETURN TO</span><h1>Your saved <em>verses.</em></h1><p>Keep meaningful passages close at hand.</p></div></div>
            <section className="bookmark-list" aria-label="Bookmarked verses">
              {bookmarks.length === 0 && <div className="empty-state">No saved verses yet. Use the heart beside a verse in the Bible to keep it here.</div>}
              {bookmarks.map((bookmark) => (
                <article className="bookmark-entry" key={bookmark.id}>
                  <p>“{bookmark.text}”</p>
                  <div className="bookmark-entry-footer"><span>{bookmark.book} {bookmark.chapter}:{bookmark.verse} · {bookmark.translation}</span><div><button className="text-button" onClick={() => openBookmark(bookmark)}>Open passage <Icon name="arrow" size={15} /></button><button className="remove-button" aria-label={`Remove ${bookmark.book} ${bookmark.chapter}:${bookmark.verse} bookmark`} onClick={() => setBookmarks((current) => current.filter((item) => item.id !== bookmark.id))}><Icon name="close" size={17} /></button></div></div>
                </article>
              ))}
            </section>
          </div>
        )}

        {page === 'Progress' && (
          <div className="page-wrap subpage">
            <div className="page-title-row"><div><span className="eyebrow">A GENTLE LOOK BACK</span><h1>Your steady <em>steps.</em></h1><p>A day counts when you complete either reading or prayer. Every return is a fresh start.</p></div></div>
            <section className="progress-overview">
              <article className="progress-stat"><span className="eyebrow">CURRENT STREAK</span><strong>{currentStreak}</strong><span>day{currentStreak === 1 ? '' : 's'}</span></article>
              <article className="progress-stat"><span className="eyebrow">LONGEST STREAK</span><strong>{longestStreak}</strong><span>day{longestStreak === 1 ? '' : 's'}</span></article>
              <article className="progress-stat"><span className="eyebrow">TOTAL ACTIVE DAYS</span><strong>{totalActiveDays}</strong><span>day{totalActiveDays === 1 ? '' : 's'} recorded</span></article>
            </section>
            <section className="streak-summary">
              <div><span className="eyebrow">YESTERDAY</span><strong>{yesterdayStreak} day{yesterdayStreak === 1 ? '' : 's'}</strong><small>{completed[getLocalDateKey(yesterday)]?.reading || completed[getLocalDateKey(yesterday)]?.prayer ? 'Your progress was kept.' : 'No reading or prayer was recorded.'}</small></div>
              <div><span className="eyebrow">THIS WEEK</span><strong>{weekDays.filter((day) => day.complete).length}</strong><small>of 7 days completed</small></div>
              <div><span className="eyebrow">LAST 30 DAYS</span><strong>{historyDays.filter((day) => day.complete).length}</strong><small>of 30 days completed</small></div>
            </section>
            <section className="week-card">
              <div className="section-heading"><div><span className="eyebrow">THIS WEEK</span><h2>One day at a time.</h2></div></div>
              <div className="week-grid">{weekDays.map((day) => (
                <div className={`week-day ${day.complete ? 'complete' : ''}`} key={day.dateKey}>
                  <span>{weekdayCodes[(day.date.getDay() + 6) % 7]}</span>
                  <strong>{day.date.getDate()}</strong>
                  <i aria-label={day.complete ? 'Practice completed' : 'No practice recorded'}>{day.complete ? <Icon name="check" size={14} /> : null}</i>
                </div>
              ))}</div>
            </section>
            <section className="history-card">
              <div className="section-heading"><div><span className="eyebrow">YOUR RECENT JOURNEY</span><h2>Previous <em>days.</em></h2></div><span className="history-count">Rolling 30-day view</span></div>
              <div className="history-grid">{historyDays.map((day) => (
                <div className={`history-day ${day.complete ? 'complete' : ''} ${day.dateKey === todayKey ? 'today' : ''}`} key={day.dateKey} title={`${day.date.toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' })}: ${day.complete ? 'Reading or prayer completed' : 'No activity recorded'}`}>
                  <span>{day.date.toLocaleDateString(undefined, { weekday: 'short' })}</span>
                  <strong>{day.date.getDate()}</strong>
                  <i aria-label={day.complete ? 'Practice completed' : 'No practice recorded'}>{day.complete ? <Icon name="check" size={12} /> : null}</i>
                  {day.reading && day.prayer && <small>Both</small>}
                  {!day.reading && !day.prayer && day.dateKey !== todayKey && <small>—</small>}
                  {(day.reading && !day.prayer) && <small>Read</small>}
                  {(!day.reading && day.prayer) && <small>Prayed</small>}
                </div>
              ))}</div>
            </section>
            <section className="streak-reminder-settings">
              <div><strong>A gentle daily reminder</strong><span>If neither reading nor prayer is checked off by your chosen time, Selah can send a quiet nudge. {Capacitor.isNativePlatform() ? 'On Android and iOS, reminders are scheduled on this device and can arrive while Selah is closed. Timing may vary with device settings.' : 'In a browser, reminders resume when Selah is reopened, but can only be delivered while Selah is open. Background delivery requires a push-notification service.'}</span></div>
              <div className="streak-reminder-controls">
                <label className="encouragement-time">Remind me at<input aria-label="Streak reminder time" type="time" value={streakReminderSettings.time} onChange={(event) => setStreakReminderSettings((current) => ({ ...current, time: event.target.value }))} /></label>
                <button className={`toggle ${streakReminderSettings.enabled ? 'toggle-on' : ''}`} role="switch" aria-checked={streakReminderSettings.enabled} aria-label={`${streakReminderSettings.enabled ? 'Turn off' : 'Turn on'} gentle streak reminders`} onClick={() => {
                  if (streakReminderSettings.enabled) {
                    setStreakReminderSettings((current) => ({ ...current, enabled: false }))
                    setToast('Gentle streak reminders are off.')
                  } else {
                    void enableStreakReminder()
                  }
                }}><span /></button>
              </div>
            </section>
          </div>
        )}

        {page === 'My rhythms' && (
          <div className="page-wrap subpage">
            <div className="page-title-row"><div><span className="eyebrow">MAKE IT YOURS</span><h1>Your daily <em>rhythms.</em></h1><p>Choose the moments that fit your life. Your schedule is saved on this device.</p></div><button className="button button-primary" onClick={() => setShowRoutineForm(true)}><Icon name="plus" size={17} /> Add a rhythm</button></div>
            <div className="rhythm-settings">
              <div className="rhythm-header"><div><strong>Your moments</strong><span>Set a time and days for each reminder.</span></div><span className="local-tag"><span className="offline-dot" /> SAVED ON DEVICE</span></div>
              {routines.length === 0 && <div className="empty-state">No moments scheduled yet. Add one that feels right.</div>}
              {routines.map((routine) => (
                <div className={`rhythm-row ${routine.active ? '' : 'inactive'}`} key={routine.id}>
                  <div className={`schedule-icon ${routine.kind === 'Prayer' ? 'prayer-icon' : 'reading-icon'}`}><Icon name={routine.kind === 'Prayer' ? 'heart' : 'book'} size={18} /></div>
                  <div className="rhythm-info"><strong>{routine.title}</strong><span>{routine.kind}</span></div>
                  <div className="day-picker" aria-label={`Days for ${routine.title}`}>{weekdayCodes.map((day, index) => {
                    const active = routine.days.includes(day)
                    return <button key={`${day}-${index}`} aria-label={`${weekdayNames[index]} ${active ? 'scheduled' : 'not scheduled'}`} className={active ? 'day-selected' : ''} onClick={() => {
                      const nextDays = active ? routine.days.filter((scheduledDay) => scheduledDay !== day) : [...routine.days, day]
                      updateRoutine(routine.id, { days: nextDays })
                    }}>{day.slice(0, 2)}</button>
                  })}</div>
                  <input aria-label={`Time for ${routine.title}`} className="time-input" type="time" value={routine.time} onChange={(event) => updateRoutine(routine.id, { time: event.target.value })} />
                  <button className={`toggle ${routine.active ? 'toggle-on' : ''}`} role="switch" aria-checked={routine.active} aria-label={`${routine.active ? 'Disable' : 'Enable'} ${routine.title}`} onClick={() => updateRoutine(routine.id, { active: !routine.active })}><span /></button>
                  <button className="remove-button" aria-label={`Remove ${routine.title}`} onClick={() => setRoutines((current) => current.filter((item) => item.id !== routine.id))}><Icon name="close" size={17} /></button>
                </div>
              ))}
            </div>
            <section className="encouragement-settings">
              <div className="encouragement-settings-copy">
                <span className="encouragement-mark"><Icon name="leaf" size={18} /></span>
                <div><strong>A daily word of encouragement</strong><span>Get a Bible verse or gentle reminder to keep going, chosen for each day.</span></div>
              </div>
              <div className="encouragement-controls">
                <label className="encouragement-time">Daily time<input aria-label="Daily encouragement time" type="time" value={encouragementSettings.time} onChange={(event) => setEncouragementSettings((current) => ({ ...current, time: event.target.value }))} /></label>
                <button className={`toggle ${encouragementSettings.enabled ? 'toggle-on' : ''}`} role="switch" aria-checked={encouragementSettings.enabled} aria-label={`${encouragementSettings.enabled ? 'Turn off' : 'Turn on'} daily encouragement`} onClick={() => {
                  if (encouragementSettings.enabled) {
                    setEncouragementSettings((current) => ({ ...current, enabled: false }))
                    setToast('Daily encouragement notifications are off.')
                  } else {
                    void enableDailyEncouragement()
                  }
                }}><span /></button>
              </div>
              <div className="encouragement-settings-footer">
                <span>{encouragementSettings.enabled ? 'On — while Selah is open and notifications are allowed. This setting is saved and resumes when you reopen Selah.' : 'Notifications are checked at your chosen time while Selah is open.'} Background delivery while the app is closed needs a push service.</span>
                <button className="text-button" onClick={() => void sendTestEncouragement()}>Send a preview</button>
              </div>
            </section>
            <div className="reminder-info"><Icon name="bell" size={18} /><div><strong>Want a gentle nudge?</strong><span>Turn on browser notifications using the bell at the top. Reminders resume when Selah is reopened and are delivered while the app is open.</span></div><button className="text-button" onClick={enableReminders}>{remindersEnabled ? 'On' : 'Enable'}</button></div>
          </div>
        )}

        <footer className="page-footer"><span>selah<span className="brand-period">.</span> A quieter daily rhythm.</span><span>Take a breath. You’re right where you need to be.</span></footer>
      </main>

      <nav className="mobile-nav" aria-label="Mobile navigation">{[['Today', 'home'], ['Bible', 'book'], ['Prayer journal', 'heart'], ['Bookmarks', 'book'], ['Progress', 'check'], ['My rhythms', 'clock']].map(([label, icon]) => <button key={label} className={page === label ? 'selected' : ''} onClick={() => navigateTo(label)}><Icon name={icon} size={19} /><span>{label === 'My rhythms' ? 'Rhythms' : label === 'Prayer journal' ? 'Journal' : label}</span></button>)}</nav>

      {showRoutineForm && <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setShowRoutineForm(false) }}><form className="routine-modal" role="dialog" aria-modal="true" aria-labelledby="routine-modal-title" onSubmit={addRoutine}>
        <div className="modal-heading"><div><span className="eyebrow">MAKE A LITTLE SPACE</span><h2 id="routine-modal-title">Add a rhythm</h2></div><button type="button" className="icon-button" aria-label="Close" onClick={() => setShowRoutineForm(false)}><Icon name="close" size={19} /></button></div>
        <label className="form-label">What would you like to make time for?<input name="title" placeholder="e.g. Morning prayer" required maxLength={50} /></label>
        <div className="form-split"><label className="form-label">Type<select name="kind"><option>Prayer</option><option>Bible reading</option></select></label><label className="form-label">Time<input name="time" type="time" defaultValue="08:00" required /></label></div>
        <fieldset className="form-label day-fieldset"><legend>Which days?</legend><div className="form-days">{weekdayCodes.map((day) => <label key={day}><input type="checkbox" name="days" value={day} defaultChecked /><span>{day.slice(0, 2)}</span></label>)}</div></fieldset>
        <button className="button button-primary modal-submit" type="submit">Save this rhythm <Icon name="arrow" size={16} /></button>
      </form></div>}
      {toast && <div role="status" className="toast"><Icon name="check" size={17} /> {toast}</div>}
    </div>
  )
}

function formatTime(time) {
  const [hours, minutes] = time.split(':').map(Number)
  return `${hours % 12 || 12}:${String(minutes).padStart(2, '0')} ${hours >= 12 ? 'PM' : 'AM'}`
}

export default App
