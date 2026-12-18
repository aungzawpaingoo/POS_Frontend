'use client'

import { useEffect } from 'react'
import { Box, Button, Dialog, Typography } from '@mui/material'
import CheckRoundedIcon from '@mui/icons-material/CheckRounded'
import ErrorOutlineRoundedIcon from '@mui/icons-material/ErrorOutlineRounded'
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined'
import { useT } from '../lib/i18n'

export type NoticeSeverity = 'success' | 'error' | 'info'

export interface NoticeState {
  open: boolean
  message: string
  severity: NoticeSeverity
  title?: string
}

interface NoticeDialogProps {
  open: boolean
  message: string
  severity?: NoticeSeverity
  title?: string
  onClose: () => void
}

const TONE: Record<NoticeSeverity, { color: string; bg: string; titleKey: string; titleFallback: string }> = {
  success: { color: '#2563EB', bg: '#F1F5FF', titleKey: 'common.done', titleFallback: 'အောင်မြင်ပါသည်' },
  error: { color: '#E53E3E', bg: '#FFF5F5', titleKey: 'common.errorTitle', titleFallback: 'မအောင်မြင်ပါ' },
  info: { color: '#7A6069', bg: '#F1F5FF', titleKey: 'common.infoTitle', titleFallback: 'အသိပေးချက်' }
}

export default function NoticeDialog({ open, message, severity = 'info', title, onClose }: NoticeDialogProps) {
  const t = useT()
  const tone = TONE[severity]

  // Success/info notices are informational, so they dismiss themselves; errors wait for the user.
  useEffect(() => {
    if (!open || severity === 'error') return
    const timer = setTimeout(onClose, 3200)
    return () => clearTimeout(timer)
  }, [open, severity, onClose])

  const Icon = severity === 'success' ? CheckRoundedIcon : severity === 'error' ? ErrorOutlineRoundedIcon : InfoOutlinedIcon

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="xs"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: '6px',
          border: '1px solid #F5E1E5',
          boxShadow: 'none',
          px: 3,
          py: 3.5
        }
      }}
    >
      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
        <Box
          sx={{
            width: 52,
            height: 52,
            borderRadius: '50%',
            bgcolor: tone.bg,
            color: tone.color,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            mb: 2
          }}
        >
          <Icon sx={{ fontSize: 28 }} />
        </Box>

        <Typography sx={{ fontWeight: 800, fontSize: '1rem', color: '#2D1520', mb: 0.75 }}>
          {title || t(tone.titleKey, tone.titleFallback)}
        </Typography>

        <Typography sx={{ fontWeight: 600, fontSize: '0.86rem', color: '#7A6069', lineHeight: 1.6 }}>
          {message}
        </Typography>

        <Button
          fullWidth
          variant="contained"
          disableElevation
          onClick={onClose}
          sx={{
            mt: 3,
            height: 44,
            bgcolor: '#2563EB',
            color: '#ffffff',
            borderRadius: '6px',
            fontWeight: 700,
            fontSize: '0.88rem',
            textTransform: 'none',
            boxShadow: 'none',
            '&:hover': { bgcolor: '#1D4ED8', boxShadow: 'none' }
          }}
        >
          {t('common.ok', 'ကောင်းပြီ')}
        </Button>
      </Box>
    </Dialog>
  )
}