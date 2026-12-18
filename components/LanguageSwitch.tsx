'use client'

import { Box, ButtonBase, Typography } from '@mui/material'
import CheckRoundedIcon from '@mui/icons-material/CheckRounded'
import LanguageIcon from '@mui/icons-material/Language'
import GTranslateIcon from '@mui/icons-material/GTranslate'
import { useLanguage, type Lang } from '../lib/i18n'

const OPTIONS: { value: Lang; label: string; caption: string; icon: typeof LanguageIcon }[] = [
  { value: 'my', label: 'မြန်မာ', caption: 'Burmese', icon: LanguageIcon },
  { value: 'en', label: 'English', caption: 'အင်္ဂလိပ်', icon: GTranslateIcon }
]

export default function LanguageSwitch() {
  const { lang, setLang } = useLanguage()

  return (
    <Box
      sx={{
        display: 'flex',
        gap: 1,
        p: 0.5,
        border: '1px solid #F5E1E5',
        borderRadius: '6px',
        bgcolor: '#ffffff'
      }}
    >
      {OPTIONS.map((option) => {
        const selected = lang === option.value
        return (
          <ButtonBase
            key={option.value}
            onClick={() => setLang(option.value)}
            aria-pressed={selected}
            sx={{
              flex: 1,
                        minHeight: 64,
              px: 1.5,
              py: 1,
                        position: 'relative',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
                        gap: 0.4,
              borderRadius: '4px',
              color: selected ? '#ffffff' : '#7A6069',
              bgcolor: selected ? '#2563EB' : 'transparent',
              transition: 'background-color 140ms ease, color 140ms ease',
              '&:hover': { bgcolor: selected ? '#1D4ED8' : '#F1F5FF' }
            }}
          >
                      {selected && (
                        <CheckRoundedIcon
                          sx={{
                            position: 'absolute',
                            top: 5,
                            right: 5,
                            fontSize: 13,
                            color: 'rgba(255,255,255,0.9)'
                          }}
                        />
                      )}
                      <option.icon sx={{ fontSize: 19, color: selected ? '#ffffff' : '#2563EB' }} />
                      <Typography sx={{ fontWeight: 700, fontSize: '0.9rem', lineHeight: 1.2 }}>
                        {option.label}
                      </Typography>
            <Typography
              sx={{
                fontWeight: 500,
                fontSize: '0.66rem',
                letterSpacing: '0.04em',
                          lineHeight: 1.2,
                color: selected ? 'rgba(255,255,255,0.78)' : '#A88F98'
              }}
            >
              {option.caption}
            </Typography>
          </ButtonBase>
        )
      })}
    </Box>
  )
}