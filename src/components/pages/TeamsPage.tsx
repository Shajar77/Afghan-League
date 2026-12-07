import { useState, useEffect, useCallback, useMemo, useRef } from 'react'
import { User } from 'lucide-react'
import { buildApiUrl, normalizeMediaUrl } from '../../config/api'
import bgAkcelKabul from '../../assets/team-bgs/bg-akcel-united-kabul.png'
import bgTeamBalkh from '../../assets/team-bgs/bg-team-balkh.png'
import bgKandaharWarriors from '../../assets/team-bgs/bg-kandahar-warriors.png'
import bgCosmicNangarhar from '../../assets/team-bgs/bg-cosmic-nangarhar.png'
import bgTeamPaktia from '../../assets/team-bgs/bg-team-paktia.png'
import './TeamsPage.css'

// ── Official Team Theme Brand Colors ────────────────────────────
export const TEAM_BRAND_COLORS: Record<string, string> = {
  akcel: '#DB1F27',
  axcel: '#DB1F27',
  kabul: '#DB1F27',
  balkh: '#FC5F04',
  kandahar: '#D9AD46',
  kandhar: '#D9AD46',
  nangarhar: '#FF001F',
  nanghar: '#FF001F',
  paktia: '#89FB1F',
}

export function getTeamAccentColor(team?: ApiTeam | null): string {
  if (!team) return '#DB1F27'
  const text = `${team.name || ''} ${team.slug || ''} ${team.city || ''}`.toLowerCase()
  if (text.includes('akcel') || text.includes('axcel') || text.includes('kabul')) {
    return '#DB1F27'
  }
  if (text.includes('balkh')) {
    return '#FC5F04'
  }
  if (text.includes('kandahar') || text.includes('kandhar')) {
    return '#D9AD46'
  }
  if (text.includes('nangarhar') || text.includes('nanghar')) {
    return '#FF001F'
  }
  if (text.includes('paktia')) {
    return '#89FB1F'
  }
  return team.primary_color || '#DB1F27'
}

export function getTeamBgImage(team?: ApiTeam | null): string | undefined {
  if (!team) return undefined
  const text = `${team.name || ''} ${team.slug || ''} ${team.city || ''}`.toLowerCase()
  if (text.includes('akcel') || text.includes('axcel') || text.includes('kabul')) {
    return bgAkcelKabul
  }
  if (text.includes('balkh')) {
    return bgTeamBalkh
  }
  if (text.includes('kandahar') || text.includes('kandhar')) {
    return bgKandaharWarriors
  }
  if (text.includes('nangarhar') || text.includes('nanghar') || text.includes('cosmic')) {
    return bgCosmicNangarhar
  }
  if (text.includes('paktia')) {
    return bgTeamPaktia
  }
  return undefined
}

// ── API Types ──────────────────────────────────────────────────
export interface ApiTeam {
  id: number | string
  name: string
  slug?: string
  city?: string
  logo_url?: string
  primary_color?: string
  captain?: string
  head_coach?: string
  assistant_coach?: string
  home_venue?: string
  founded?: string | number
}

export interface ApiPlayer {
  id: number | string
  full_name?: string
  first_name?: string
  last_name?: string
  nationality?: string
  playing_role?: string
  category?: string
  player_category?: string
  photo_url?: string
  photo?: string
  headshot_url?: string
  profile_photo_url?: string
  registration_code?: string
  is_captain?: boolean | 0 | 1
  jersey_number?: number | string
  batting_hand?: string
  bowling_arm?: string
  bowling_style?: string
}

// ── Role Categorization ────────────────────────────────────────
export type RoleCategory = 'batters' | 'all-rounders' | 'bowlers' | 'wicketkeepers' | 'others'

export const ROLE_SECTIONS: { id: RoleCategory; label: string }[] = [
  { id: 'batters', label: 'BATTERS' },
  { id: 'all-rounders', label: 'ALL-ROUNDERS' },
  { id: 'bowlers', label: 'BOWLERS' },
  { id: 'wicketkeepers', label: 'WICKETKEEPERS' },
  { id: 'others', label: 'ADDITIONAL SQUAD' },
]

export function categorizePlayerRole(roleStr?: string): RoleCategory {
  if (!roleStr) return 'others'
  const r = roleStr.toLowerCase()
  if (r.includes('wicket') || r.includes('keeper') || r.includes('wk')) {
    return 'wicketkeepers'
  }
  if (r.includes('all') && (r.includes('round') || r.includes('rounder') || r.includes('allrounder'))) {
    return 'all-rounders'
  }
  if (r.includes('bat') || r.includes('batsman')) {
    return 'batters'
  }
  if (
    r.includes('bowl') ||
    r.includes('ball') ||
    r.includes('spinner') ||
    r.includes('pacer') ||
    r.includes('fast') ||
    r.includes('medium')
  ) {
    return 'bowlers'
  }
  return 'others'
}

// ── Helpers ────────────────────────────────────────────────────
function getPlayerName(p: ApiPlayer): string {
  if (p.full_name) return p.full_name
  const parts = [p.first_name, p.last_name].filter(Boolean)
  return parts.length > 0 ? parts.join(' ') : 'Unknown Player'
}

function getPlayerPhoto(p: ApiPlayer): string {
  const raw =
    p.photo_url ||
    p.photo ||
    p.headshot_url ||
    p.profile_photo_url ||
    (p as any).headshot_image_url ||
    (p as any).image_url ||
    (p as any).avatar ||
    ''
  return normalizeMediaUrl(raw)
}

function isCaptain(p: ApiPlayer): boolean {
  return p.is_captain === true || p.is_captain === 1
}

// ── Fast Player Card Avatar with Fallback ───────────────────────
function PlayerCardAvatar({
  name,
  photoUrl,
  accentColor = '#DB1F27',
  priority = false,
}: {
  name: string
  photoUrl?: string
  accentColor?: string
  priority?: boolean
}) {
  const [loaded, setLoaded] = useState(false)
  const [err, setErr] = useState(false)
  const imgRef = useRef<HTMLImageElement | null>(null)

  useEffect(() => {
    setErr(false)
    if (imgRef.current && imgRef.current.complete && imgRef.current.naturalWidth > 0) {
      setLoaded(true)
    } else {
      setLoaded(false)
    }
  }, [photoUrl])

  const initials = (name || '')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || '')
    .join('') || 'PL'

  return (
    <div className="showcase-player-photo-wrap">
      {/* Fallback silhouette and initials rendered synchronously */}
      {(!loaded || err || !photoUrl) && (
        <div
          className="showcase-player-photo-fallback"
          style={{
            background: 'rgba(2, 27, 121, 0.4)',
            color: accentColor,
          }}
        >
          <div className="fallback-inner">
            <User size={64} className="fallback-icon" />
            <span className="fallback-initials">{initials}</span>
          </div>
        </div>
      )}

      {/* Actual photo streams in progressively */}
      {photoUrl && !err && (
        <img
          ref={imgRef}
          src={photoUrl}
          alt={name}
          className={`showcase-player-photo-img ${loaded ? 'is-loaded' : 'is-loading'}`}
          loading="eager"
          decoding="async"
          fetchPriority={priority ? 'high' : 'auto'}
          onLoad={() => setLoaded(true)}
          onError={() => setErr(true)}
        />
      )}
    </div>
  )
}

// ── Team Logo Avatar Component ─────────────────────────────────
function TeamSelectorLogo({
  name,
  logoUrl,
  accentColor,
}: {
  name: string
  logoUrl?: string
  accentColor?: string
}) {
  const [loaded, setLoaded] = useState(false)
  const [err, setErr] = useState(false)
  const imgRef = useRef<HTMLImageElement | null>(null)
  const normalizedUrl = normalizeMediaUrl(logoUrl)

  useEffect(() => {
    setErr(false)
    if (imgRef.current && imgRef.current.complete && imgRef.current.naturalWidth > 0) {
      setLoaded(true)
    } else {
      setLoaded(false)
    }
  }, [normalizedUrl])

  const initials = name
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  return (
    <div className="inline-team-logo-box">
      {(!loaded || err || !normalizedUrl) && (
        <div
          className="inline-team-logo-fallback"
          style={{
            color: accentColor,
            borderColor: `${accentColor}55`,
          }}
        >
          {initials}
        </div>
      )}

      {normalizedUrl && !err && (
        <img
          ref={imgRef}
          src={normalizedUrl}
          alt={`${name} Logo`}
          className={`inline-team-logo-img ${loaded ? 'is-loaded' : 'is-loading'}`}
          loading="eager"
          decoding="async"
          fetchPriority="high"
          onLoad={() => setLoaded(true)}
          onError={() => setErr(true)}
        />
      )}
    </div>
  )
}

// ── Module-level Cache (persists across route switches) ─────────
let cachedTeamsList: ApiTeam[] | null = null
const cachedSquadMap: Record<string, ApiPlayer[]> = {}
const inFlightSquadFetches: Record<string, Promise<ApiPlayer[]>> = {}
const preloadedImageUrls = new Set<string>()

function preloadImageUrl(url?: string) {
  if (!url || preloadedImageUrls.has(url) || typeof Image === 'undefined') return
  preloadedImageUrls.add(url)
  const img = new Image()
  img.decoding = 'async'
  img.src = url
}

async function fetchTeamSquadCached(teamId: string | number): Promise<ApiPlayer[]> {
  const key = String(teamId)
  if (cachedSquadMap[key]) return cachedSquadMap[key]
  if (key in inFlightSquadFetches) return inFlightSquadFetches[key]

  const promise = (async () => {
    try {
      const res = await fetch(buildApiUrl(`/team-players/team/${teamId}`))
      if (!res.ok) throw new Error('Failed to load squad.')
      const json = await res.json()
      const list: ApiPlayer[] = Array.isArray(json)
        ? json
        : json.data?.players || json.data || json.players || []
      cachedSquadMap[key] = list
      return list
    } catch {
      return []
    } finally {
      delete inFlightSquadFetches[key]
    }
  })()

  inFlightSquadFetches[key] = promise
  return promise
}

// ── Main Page Component ────────────────────────────────────────
export function TeamsPage() {
  const [teams, setTeams] = useState<ApiTeam[]>(() => cachedTeamsList || [])
  const [isLoadingTeams, setIsLoadingTeams] = useState<boolean>(() => !cachedTeamsList)
  const [teamsError, setTeamsError] = useState<string | null>(null)

  // Active Selected Team
  const [activeTeamId, setActiveTeamId] = useState<string | number | null>(() =>
    cachedTeamsList && cachedTeamsList.length > 0 ? cachedTeamsList[0].id : null
  )

  // Squad Cache: map of teamId -> ApiPlayer[]
  const [squadCache, setSquadCache] = useState<Record<string | number, ApiPlayer[]>>(() => ({
    ...cachedSquadMap,
  }))
  const [isLoadingSquad, setIsLoadingSquad] = useState(false)

  // Fetch teams list
  const loadTeams = useCallback(async () => {
    if (!cachedTeamsList) {
      setIsLoadingTeams(true)
    }
    setTeamsError(null)
    try {
      const res = await fetch(buildApiUrl('/teams'))
      if (!res.ok) throw new Error('Failed to load teams.')
      const json = await res.json()
      const list: ApiTeam[] = Array.isArray(json)
        ? json
        : json.data?.teams || json.data || json.teams || []
      cachedTeamsList = list
      setTeams(list)

      // Preload all team logos immediately
      list.forEach((team) => preloadImageUrl(normalizeMediaUrl(team.logo_url)))

      // Auto-select first team
      if (list.length > 0) {
        setActiveTeamId((prev) => (prev ? prev : list[0].id))
      }
    } catch {
      if (!cachedTeamsList) {
        setTeamsError('Unable to load teams.')
      }
    } finally {
      setIsLoadingTeams(false)
    }
  }, [])

  useEffect(() => {
    loadTeams()
  }, [loadTeams])

  // Active Team Object
  const activeTeam = useMemo(() => {
    if (!teams.length) return null
    return teams.find((t) => String(t.id) === String(activeTeamId)) || teams[0]
  }, [teams, activeTeamId])

  const activeColor = useMemo(() => {
    return getTeamAccentColor(activeTeam)
  }, [activeTeam])

  // Fetch squad for active team
  const fetchSquadForTeam = useCallback(async (teamId: string | number) => {
    const key = String(teamId)
    if (cachedSquadMap[key]) {
      setSquadCache((prev) => (prev[teamId] ? prev : { ...prev, [teamId]: cachedSquadMap[key] }))
      return
    }

    setIsLoadingSquad(true)
    const list = await fetchTeamSquadCached(teamId)
    setSquadCache((prev) => ({
      ...prev,
      [teamId]: list,
    }))
    setIsLoadingSquad(false)
  }, [])

  // Trigger fetch squad when active team changes
  useEffect(() => {
    if (activeTeam?.id) {
      fetchSquadForTeam(activeTeam.id)
    }
  }, [activeTeam?.id, fetchSquadForTeam])

  // Prefetch remaining teams' squads & player photos in background so switching teams is instant
  useEffect(() => {
    if (!teams.length || !activeTeam?.id) return
    let cancelled = false

    const timer = window.setTimeout(() => {
      teams.forEach(async (team) => {
        if (cancelled || String(team.id) === String(activeTeam.id)) return
        const list = await fetchTeamSquadCached(team.id)
        if (cancelled) return
        setSquadCache((prev) => (prev[team.id] ? prev : { ...prev, [team.id]: list }))
        list.forEach((player) => preloadImageUrl(getPlayerPhoto(player)))
      })
    }, 350)

    return () => {
      cancelled = true
      window.clearTimeout(timer)
    }
  }, [teams, activeTeam?.id])

  // Current active team squad
  const currentSquad: ApiPlayer[] = useMemo(() => {
    if (!activeTeam) return []
    return squadCache[activeTeam.id] || []
  }, [activeTeam, squadCache])

  // Group players into defined role categories (Batters, All-Rounders, Bowlers, Wicketkeepers)
  const groupedSquad = useMemo(() => {
    const groups: { section: (typeof ROLE_SECTIONS)[number]; players: ApiPlayer[] }[] = []

    ROLE_SECTIONS.forEach((section) => {
      const sectionPlayers = currentSquad.filter(
        (p) => categorizePlayerRole(p.playing_role) === section.id
      )
      if (sectionPlayers.length > 0) {
        groups.push({ section, players: sectionPlayers })
      }
    })
    return groups
  }, [currentSquad])

  const isBrightAccent = activeColor.toLowerCase() === '#89fb1f'

  return (
    <div className="teams-page-container">
      {/* ── TOP HERO BANNER & FRANCHISE SELECTOR STRIP ── */}
      <section className="teams-hero">
        <div className="teams-hero-top-row">
          <div className="teams-hero-title-wrap">
            <span className="teams-live-badge">APL 2026 SEASON</span>
            <h1 className="teams-main-title">
              TEAMS<span className="dot-accent">.</span>
            </h1>
          </div>

          {/* ── FRANCHISE LOGOS IN ONE LINE ON THE RIGHT ── */}
          {!isLoadingTeams && !teamsError && teams.length > 0 && (
            <div className="teams-inline-logos-strip" role="tablist" aria-label="Select Franchise">
              {teams.map((team) => {
                const teamColor = getTeamAccentColor(team)
                const teamBg = getTeamBgImage(team)
                const isActive = String(team.id) === String(activeTeam?.id)

                return (
                  <button
                    key={team.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    title={team.name}
                    aria-label={`Select ${team.name}`}
                    className={`inline-team-logo-btn ${isActive ? 'is-active' : ''}`}
                    onClick={() => setActiveTeamId(team.id)}
                    style={
                      {
                        '--team-accent': teamColor,
                        ...(teamBg ? { backgroundImage: `url(${teamBg})` } : {}),
                      } as React.CSSProperties
                    }
                  >
                    <TeamSelectorLogo
                      name={team.name}
                      logoUrl={team.logo_url}
                      accentColor={teamColor}
                    />
                    {isActive && <div className="inline-team-active-bar" />}
                  </button>
                )
              })}
            </div>
          )}
        </div>
      </section>

      {/* ── DIVIDER BETWEEN HEADER AND PLAYERS SECTION ── */}
      <div className="teams-header-divider" role="separator" />

      {/* ── ACTIVE TEAM HEADER & SQUAD SHOWCASE ── */}
      <main className="teams-squad-section">
        <div className="teams-squad-inner">
          {/* Loading Teams */}
          {isLoadingTeams && (
            <div className="fixtures-state-box">
              <div className="fixtures-spinner" />
              <p>Loading franchises…</p>
            </div>
          )}

          {/* Teams Error */}
          {!isLoadingTeams && teamsError && (
            <div className="fixtures-state-box">
              <p className="fixtures-error-msg">{teamsError}</p>
              <button type="button" className="fixtures-retry-btn" onClick={loadTeams}>
                Try Again
              </button>
            </div>
          )}

          {/* Active Franchise Roster View */}
          {!isLoadingTeams && !teamsError && activeTeam && (
            <>
              {/* ── SELECTED TEAM NAME IN CENTER (FULLY UNDERLINED) ── */}
              <div className="selected-team-header">
                <h2 className="selected-team-title">{activeTeam.name}</h2>
                <div
                  className="selected-team-line"
                  style={{ backgroundColor: activeColor }}
                />
              </div>

              {/* ── PLAYERS SHOWCASE BODY (DIVIDED BY CATEGORIES) ── */}
              <div className="teams-squad-body">
                {isLoadingSquad && currentSquad.length === 0 ? (
                  <div className="fixtures-state-box" style={{ minHeight: 260 }}>
                    <div className="fixtures-spinner" />
                    <p>Loading squad for {activeTeam.name}…</p>
                  </div>
                ) : currentSquad.length === 0 || groupedSquad.length === 0 ? (
                  <div className="fixtures-state-box" style={{ minHeight: 240 }}>
                    <p className="fixtures-empty-msg">
                      No squad members registered for {activeTeam.name} yet.
                    </p>
                  </div>
                ) : (
                  groupedSquad.map(({ section, players }, groupIdx) => (
                    <section key={section.id} className="squad-category-group">
                      <div className="squad-category-header">
                        <h3 className="squad-category-title">{section.label}</h3>
                        <div className="squad-category-divider" />
                      </div>

                      <div className="showcase-players-grid">
                        {players.map((player, idx) => {
                          const playerName = getPlayerName(player)
                          const photoUrl = getPlayerPhoto(player)
                          const captain = isCaptain(player)
                          const roleName = player.playing_role || 'Player'

                          return (
                            <article
                              key={player.id ?? idx}
                              className="showcase-player-card"
                              style={
                                {
                                  '--card-accent': activeColor,
                                } as React.CSSProperties
                              }
                            >
                              {/* Top Photo & Floating Badges */}
                              <div className="player-card-media">
                                <PlayerCardAvatar
                                  name={playerName}
                                  photoUrl={photoUrl}
                                  accentColor={activeColor}
                                  priority={groupIdx === 0 && idx < 6}
                                />

                                {/* Floating Top Left Badge: Captain */}
                                {captain && (
                                  <div className="card-top-left-badges">
                                    <span
                                      className="badge-captain"
                                      style={{
                                        backgroundColor: activeColor,
                                        color: isBrightAccent ? '#0a1240' : '#ffffff',
                                      }}
                                    >
                                      (C) CAPTAIN
                                    </span>
                                  </div>
                                )}
                              </div>

                              {/* Bottom Details Box */}
                              <div className="player-card-details">
                                <div className="player-identity-row">
                                  <h4 className="player-display-name" title={playerName}>
                                    {playerName}
                                  </h4>
                                </div>

                                <div className="player-submeta-row">
                                  <span className="player-role-badge">
                                    {roleName}
                                  </span>

                                  {player.nationality && (
                                    <span className="player-nationality-pill">
                                      {player.nationality}
                                    </span>
                                  )}
                                </div>
                              </div>

                              {/* Card Bottom Accent Line */}
                              <div
                                className="player-card-accent-bar"
                                style={{ backgroundColor: activeColor }}
                              />
                            </article>
                          )
                        })}
                      </div>
                    </section>
                  ))
                )}
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  )
}
