"use client"

import React, { useEffect, useState } from 'react'
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Typography
} from '@mui/material'
import LogoutRoundedIcon from '@mui/icons-material/LogoutRounded'
import { useAppState } from '../lib/store'
import { useT } from '../lib/i18n'
import LanguageSwitch from './LanguageSwitch'

const ROLE_KEYS: Record<string, string> = {
  owner: 'profile.owner',
  admin: 'profile.admin',
  manager: 'profile.manager',
  employee: 'profile.employee',
  cashier: 'profile.cashier'
}

const STATUS_KEYS: Record<string, string> = {
  active: 'profile.statusActive',
  inactive: 'profile.statusInactive',
  suspended: 'profile.statusSuspended'
}

function getInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return '?'
  if (parts.length === 1) return parts[0].slice(0, 1).toUpperCase()
  return (parts[0].slice(0, 1) + parts[parts.length - 1].slice(0, 1)).toUpperCase()
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'baseline',
        justifyContent: 'space-between',
        gap: 2,
        py: 1.6
      }}
    >
      <Typography sx={{ color: '#A88F98', fontWeight: 500, fontSize: '0.8rem', flexShrink: 0 }}>
        {label}
      </Typography>
      <Typography
        sx={{
          color: '#2D1520',
          fontWeight: 600,
          fontSize: '0.84rem',
          textAlign: 'right',
          wordBreak: 'break-word'
        }}
      >
        {value}
      </Typography>
    </Box>
  )
}

export default function ProfileView() {
  const { state, fetchProfile, logout } = useAppState()
  const t = useT()
  const user = state.user

  const [confirmLogout, setConfirmLogout] = useState(false)

  // The provider's own profile fetch runs before a token exists, so pull the full
  // record (organization / branch / status) once if it is still missing here.
  useEffect(() => {
    if (!state.user?.organizationName) void fetchProfile()
  }, [])

  const displayName = user?.name?.trim() || user?.email?.split('@')[0] || t('profile.username', 'User')
  const initials = getInitials(displayName)
  const roleLabel = user?.role
    ? t(ROLE_KEYS[user.role.toLowerCase()] || '', user.role)
    : t('profile.employee')
  const statusLabel = user?.status
    ? t(STATUS_KEYS[user.status.toLowerCase()] || '', user.status)
    : t('profile.statusActive')
  const isActive = (user?.status || 'active').toLowerCase() === 'active'
  const isEmailAddress = Boolean(user?.email?.includes('@'))
  const accountIdentifierLabel = isEmailAddress ? t('profile.email') : t('profile.username')

  const handleLogout = () => {
    setConfirmLogout(false)
    logout()
  }

  return (
    <Box
          sx={{
            mx: -2,
            mt: -2,
            pb: 2,
            minHeight: 'calc(100dvh - 136px)',
            display: 'flex',
            flexDirection: 'column'
          }}
        >
      {/* Identity */}
      <Box
        sx={{
          px: 2,
          pt: 3,
          pb: 2.5,
          display: 'flex',
          alignItems: 'center',
          gap: 2
        }}
      >
        <Box
          aria-hidden
          sx={{
            width: 76,
            height: 76,
            borderRadius: '6px',
            bgcolor: '#2563EB',
            color: '#ffffff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
            fontSize: '1.4rem',
            fontWeight: 700,
            letterSpacing: '0.02em',
            userSelect: 'none'
          }}
        >
          {initials}
        </Box>

        <Box sx={{ minWidth: 0, flex: 1 }}>
          <Typography
            sx={{
              color: '#2D1520',
              fontWeight: 700,
              fontSize: '1.15rem',
              letterSpacing: '-0.02em',
              wordBreak: 'break-word'
            }}
          >
            {displayName}
          </Typography>

          <Typography
            sx={{
              mt: 0.35,
              color: '#A88F98',
              fontWeight: 500,
              fontSize: '0.78rem',
              wordBreak: 'break-all'
            }}
          >
            {user?.email || '—'} · {roleLabel}
          </Typography>

          <Box
            sx={{
              mt: 0.9,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 0.6,
              px: 0.9,
              py: 0.3,
              borderRadius: '4px',
              bgcolor: isActive ? '#F1F5FF' : '#FFF5F5'
            }}
          >
            <Box
              sx={{
                width: 5,
                height: 5,
                borderRadius: '50%',
                bgcolor: isActive ? '#2563EB' : '#E53E3E'
              }}
            />
            <Typography
              sx={{
                color: isActive ? '#2563EB' : '#E53E3E',
                fontWeight: 700,
                fontSize: '0.68rem'
              }}
            >
              {statusLabel}
            </Typography>
          </Box>
        </Box>
      </Box>

      {/* Account details */}
            <Box sx={{ px: 2, pt: 1 }}>
        <Typography
          sx={{
            color: '#A88F98',
            fontWeight: 700,
            fontSize: '0.68rem',
            letterSpacing: '0.08em',
            mb: 0.5
          }}
        >
          {t('profile.accountDetails')}
        </Typography>

                  <DetailRow label={t('profile.organization')} value={user?.organizationName || '—'} />
                  <DetailRow label={t('profile.branch')} value={user?.branchName || '—'} />
        <DetailRow label={accountIdentifierLabel} value={user?.email || '—'} />
                        <DetailRow label={t('profile.role')} value={roleLabel} />
      </Box>

                        {/* Language preference lives here so it reads as an account setting */}
                              <Box
                                sx={{
                                  px: 2,
                                  pt: 3,
                                  display: 'flex',
                                  flexDirection: 'column',
                                  alignItems: 'center',
                                  justifyContent: 'center'
                                }}
                              >
                                <Typography
                                  sx={{
                                    color: '#A88F98',
                                    fontWeight: 700,
                                    fontSize: '0.68rem',
                                    letterSpacing: '0.08em',
                                    mb: 1.25,
                                    textAlign: 'center'
                                  }}
                                >
                                  {t('profile.language')}
                                </Typography>
                                <Box sx={{ width: '100%', maxWidth: 320, mx: 'auto' }}>
                                  <LanguageSwitch />
                                </Box>
                              </Box>

                              <Box sx={{ flex: 1 }} />

            {/* Logout pinned just above the bottom tab bar */}
      <Box
        role="button"
        tabIndex={0}
        onClick={() => setConfirmLogout(true)}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault()
            setConfirmLogout(true)
          }
        }}
        sx={{
          px: 2,
          py: 1.75,
          display: 'flex',
          alignItems: 'center',
          gap: 1.5,
          cursor: 'pointer',
          transition: 'background-color 140ms ease',
          '&:hover': { bgcolor: '#FFF5F5' },
          '&:active': { bgcolor: '#FFEDED' }
        }}
      >
        <LogoutRoundedIcon sx={{ fontSize: 19, color: '#E53E3E', flexShrink: 0 }} />
        <Box sx={{ minWidth: 0, flex: 1 }}>
          <Typography sx={{ color: '#E53E3E', fontWeight: 700, fontSize: '0.86rem', lineHeight: 1.4 }}>
                        {t('profile.logout')}
          </Typography>
          <Typography sx={{ color: '#C4A3AF', fontWeight: 500, fontSize: '0.73rem', lineHeight: 1.5 }}>
                        {t('profile.logoutHint')}
          </Typography>
        </Box>
      </Box>

                        <Typography sx={{ textAlign: 'center', color: '#DCC6CC', fontWeight: 500, fontSize: '0.68rem', pb: 1.5 }}>
                          Orbit POS · v1.0
                        </Typography>

      {/* Logout Confirmation */}
      <Dialog
        open={confirmLogout}
        onClose={() => setConfirmLogout(false)}
        PaperProps={{
          sx: {
            borderRadius: '6px',
            boxShadow: '0 12px 40px rgba(45,21,32,0.14)',
            border: 'none',
            maxWidth: 320,
            m: 2
          }
        }}
      >
        <DialogTitle sx={{ fontWeight: 700, color: '#2D1520', fontSize: '0.98rem', pb: 1, pt: 2.5, px: 2.5 }}>
          {t('profile.logoutConfirmTitle', 'အကောင့်မှ ထွက်ခွာမည်လား?')}
        </DialogTitle>
        <DialogContent sx={{ pb: 1, px: 2.5 }}>
          <Typography sx={{ color: '#A88F98', fontWeight: 500, fontSize: '0.8rem', lineHeight: 1.7 }}>
                      {t('profile.logoutConfirmBody', 'ထွက်ခွာပြီးပါက ပြန်လည်အသုံးပြုရန် အကောင့်ဖြင့် ပြန်လည်ဝင်ရောက်ရန် လိုအပ်ပါမည်။')}
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 2.5, pb: 2, pt: 1.5, gap: 1 }}>
          <Button
            onClick={() => setConfirmLogout(false)}
            sx={{
              textTransform: 'none',
              fontWeight: 600,
              fontSize: '0.8rem',
              color: '#7A6069',
              borderRadius: '4px',
              px: 1.5,
              '&:hover': { bgcolor: '#F1F5FF' }
            }}
          >
            {t('profile.stay', 'မထွက်တော့ပါ')}
          </Button>
          <Button
            onClick={handleLogout}
            variant="contained"
            disableElevation
            sx={{
              textTransform: 'none',
              fontWeight: 700,
              fontSize: '0.8rem',
              bgcolor: '#E53E3E',
              borderRadius: '4px',
              px: 1.75,
              boxShadow: 'none',
              '&:hover': { bgcolor: '#C53030', boxShadow: 'none' }
            }}
          >
            {t('profile.leave', 'ထွက်ခွာမည်')}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}