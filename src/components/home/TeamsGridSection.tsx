import { useState, useEffect } from 'react'
import { buildApiUrl, normalizeMediaUrl } from '../../config/api'
import bgAkcelKabul from '../../assets/team-bgs/bg-akcel-united-kabul.png'
import bgTeamBalkh from '../../assets/team-bgs/bg-team-balkh.png'
import bgKandaharWarriors from '../../assets/team-bgs/bg-kandahar-warriors.png'
import bgCosmicNangarhar from '../../assets/team-bgs/bg-cosmic-nangarhar.png'
import bgTeamPaktia from '../../assets/team-bgs/bg-team-paktia.png'

interface HomeTeam {
  id: number | string
  name: string
  slug?: string
  city?: string
  logo_url?: string
}

function getTeamBgImage(team: HomeTeam): string | undefined {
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

let cachedHomeTeams: HomeTeam[] | null = null

export function TeamsGridSection() {
  const [teams, setTeams] = useState<HomeTeam[]>(() => cachedHomeTeams || [])

  useEffect(() => {
    if (cachedHomeTeams) return
    let cancelled = false
    fetch(buildApiUrl('/teams'))
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error('Failed'))))
      .then((json) => {
        if (cancelled) return
        const list: HomeTeam[] = Array.isArray(json)
          ? json
          : json.data?.teams || json.data || json.teams || []
        cachedHomeTeams = list
        setTeams(list)
      })
      .catch(() => {
        // Keep empty on error
      })
    return () => {
      cancelled = true
    }
  }, [])

  return (
    <div className="teams-section">
      <h2 className="teams-section-heading">OUR TEAMS</h2>

      <div className="teams-grid">
        {teams.map((team) => {
          const logoUrl = normalizeMediaUrl(team.logo_url)
          const bgImage = getTeamBgImage(team)

          return (
            <a
              key={team.id}
              href="#teams"
              className="team-card"
              aria-label={team.name}
              style={bgImage ? { backgroundImage: `url(${bgImage})` } : undefined}
            >
              {logoUrl && (
                <img
                  src={logoUrl}
                  alt={`${team.name} Logo`}
                  className="team-logo-img"
                  loading="eager"
                  decoding="async"
                />
              )}
            </a>
          )
        })}
      </div>
    </div>
  )
}
