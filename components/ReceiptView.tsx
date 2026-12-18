"use client"

import React, { useState, useEffect, useRef } from 'react'
import { useAppState } from '../lib/store'
import { useT } from '../lib/i18n'
import {
  Box,
  Typography,
  Button,
  Divider,
  Grid,
  TextField,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  CircularProgress,
  Alert
} from '@mui/material'
import { Dialog, DialogTitle, DialogContent, DialogActions } from '@mui/material';
import {
  ExpandMore as ExpandMoreIcon,
  Print as PrintIcon,
  CalendarMonth as CalendarIcon,
  FolderOff as EmptyIcon
} from '@mui/icons-material'

interface ReceiptItem {
  name: string
  price: string | number
  quantity: number
}

interface Receipt {
  id: string
  time: string
  total: number
  paid: number
  method: 'cash' | 'kpay' | string
  change_returned: number
  mode: 'full' | 'split' | string
  items?: ReceiptItem[]
}

// interface PaymentViewProps {
//   onPaymentComplete?: () => void
// }

interface ReceiptViewProps {
  onPaymentComplete?: () => void
  onCollectBalance?: (orderId: string, balance: number) => void
}

// export default function PaymentView({ onPaymentComplete }: PaymentViewProps) {
export default function ReceiptView({ onPaymentComplete, onCollectBalance }: ReceiptViewProps) {
  const { state, fetchReceiptsByDate, printReceiptDirectly } = useAppState()
  const t = useT()
  const receipts = (state.receipts || []) as Receipt[]
  const isReceiptsLoading = state.isReceiptsLoading

  const [selectedDate, setSelectedDate] = useState<string>(() => {
    const today = new Date()
    const yyyy = today.getFullYear()
    const mm = String(today.getMonth() + 1).padStart(2, '0')
    const dd = String(today.getDate()).padStart(2, '0')
    return `${yyyy}-${mm}-${dd}`
  })

  const [printingId, setPrintingId] = useState<string | null>(null)
  const [uiFeedback, setUiFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

    const [renderedDate, setRenderedDate] = useState(selectedDate)

  // Pull-to-refresh: track the touch travel distance while the list sits at the top.
  const [pullDistance, setPullDistance] = useState(0)
  const touchStartYRef = useRef(0)
  const pullingRef = useRef(false)
  const PULL_THRESHOLD = 60

  useEffect(() => {
    fetchReceiptsByDate(selectedDate)
  }, [selectedDate])

    useEffect(() => {
      if (!isReceiptsLoading) setRenderedDate(selectedDate)
    }, [isReceiptsLoading, selectedDate])

    const hasStaleDate = renderedDate !== selectedDate
    const visibleReceipts = hasStaleDate ? [] : receipts
    const hasVisibleReceipts = visibleReceipts.length > 0
    const showSkeleton = hasVisibleReceipts === false && (isReceiptsLoading || hasStaleDate)

  const handleRefreshData = () => {
    fetchReceiptsByDate(selectedDate)
  }

  const getScrollParent = (node: HTMLElement | null): HTMLElement | null => {
      let el = node?.parentElement ?? null
      while (el) {
        const overflowY = window.getComputedStyle(el).overflowY
        if (overflowY === 'auto' || overflowY === 'scroll') return el
        el = el.parentElement
      }
      return null
    }

    const handleTouchStart = (e: React.TouchEvent) => {
      const scroller = getScrollParent(e.currentTarget as HTMLElement)
      if (scroller && scroller.scrollTop > 0) {
      pullingRef.current = false
      return
    }
    pullingRef.current = true
    touchStartYRef.current = e.touches[0].clientY
  }

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!pullingRef.current) return
    const distance = e.touches[0].clientY - touchStartYRef.current
    if (distance <= 0) {
      setPullDistance(0)
      return
    }
    // Rubber-band the indicator so it never grows past a comfortable height.
    setPullDistance(Math.min(distance * 0.5, 80))
  }

  const handleTouchEnd = () => {
    if (!pullingRef.current) return
    pullingRef.current = false
    if (pullDistance >= PULL_THRESHOLD) {
      handleRefreshData()
    }
    setPullDistance(0)
  }

  const handleDateInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.value) {
      setSelectedDate(e.target.value)
    }
  }

  const parseDisplayTime = (timeString: string) => {
    if (!timeString || !timeString.includes(':')) return timeString
    try {
      const [hours, minutes] = timeString.split(':')
      const hour = parseInt(hours)
      const ampm = hour >= 12 ? 'PM' : 'AM'
      const displayHour = hour % 12 || 12
      return `${displayHour}:${minutes} ${ampm}`
    } catch {
      return timeString
    }
  }

  const totalSalesForToday = visibleReceipts.reduce((sum, item) => sum + (item.paid || 0), 0)

  const handlePrintReceiptJob = async (receiptId: string) => {
    setPrintingId(receiptId)
    setUiFeedback(null)

    const result = await printReceiptDirectly(receiptId)

    if (result && result.status === 'success') {
      setUiFeedback({ type: 'success', text: t('receipt.printSuccess') })
    } else {
      setUiFeedback({ type: 'error', text: result?.message || t('receipt.printError') })
    }
    setPrintingId(null)
  }

  return (
    <Box
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      onTouchCancel={handleTouchEnd}
      sx={{ width: { xs: '100%', md: '95%' }, mx: 'auto', pb: 6 }}
    >
      {uiFeedback && (
        <Alert
          severity={uiFeedback.type}
          onClose={() => setUiFeedback(null)}
          sx={{ mb: 3, borderRadius: '8px', border: `1px solid ${uiFeedback.type === 'success' ? '#D1E7DD' : '#F8D7DA'}`, boxShadow: 'none' }}
        >
          {uiFeedback.text}
        </Alert>
      )}

      {/* Pull-to-refresh indicator */}
            <Box
              sx={{
                height: isReceiptsLoading ? 34 : pullDistance,
                transition: pullDistance === 0 ? 'height 0.2s ease' : 'none',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 1,
                overflow: 'hidden',
              }}
            >
              {isReceiptsLoading && (
                <>
                  <CircularProgress size={16} sx={{ color: '#2563EB' }} />
                  <Typography variant="caption" sx={{ color: '#7A6069', fontWeight: 700 }}>
                    {t('receipt.loading')}
                  </Typography>
                </>
              )}
              {!isReceiptsLoading && pullDistance > 0 && (
                <Typography variant="caption" sx={{ color: '#C4A3AF', fontWeight: 700 }}>
                                      {pullDistance >= PULL_THRESHOLD ? t('receipt.release') : t('receipt.pull')}
          </Typography>
              )}
            </Box>

            {/* Date Filter Segment */}
            <Box display="flex" alignItems="center" gap={1.5} mb={3} sx={{ width: '100%' }}>
              <TextField
                type="date"
                value={selectedDate}
                onChange={handleDateInputChange}
                size="medium"
                fullWidth
                InputProps={{
                  startAdornment: <CalendarIcon sx={{ color: '#2563EB', mr: 1, fontSize: '20px' }} />,
                }}
                sx={{
                  bgcolor: '#ffffff',
                  maxWidth: { xs: '100%', sm: '360px' },
                  '& .MuiOutlinedInput-root': {
              borderRadius: '8px',
                    '& fieldset': { borderColor: '#F5E1E5' },
                    '&:hover fieldset': { borderColor: '#2563EB' },
                    '&.Mui-focused fieldset': { borderColor: '#2563EB', borderWidth: '1px' }
                  }
                }}
              />
      </Box>

      {/* Today's total — no card chrome, the number carries the hierarchy */}
            <Box sx={{ borderTop: '1px solid #F5E1E5', borderBottom: '1px solid #F5E1E5', py: 2.5, mb: 3.5 }}>
              <Typography sx={{ color: '#000000', fontWeight: 800, fontSize: '0.82rem', mb: 0.5 }}>
                {t('receipt.todayTotal')}
              </Typography>
              <Typography sx={{ fontWeight: 700, color: '#2563EB', fontSize: '1.65rem', letterSpacing: '-0.02em', lineHeight: 1.2 }}>
                {totalSalesForToday.toLocaleString()} <Box component="span" sx={{ fontSize: '0.85rem', fontWeight: 600, color: '#93C5FD' }}>MMK</Box>
              </Typography>
            </Box>

            <Typography sx={{ fontWeight: 800, color: '#000000', fontSize: '0.82rem', mb: 1 }}>
              {t('receipt.list')} ({visibleReceipts.length}{t('receipt.countSuffix')})
      </Typography>

            {showSkeleton && (
        <Box display="flex" flexDirection="column" alignItems="center" justifyContent="center" py={10} gap={2}>
          <CircularProgress size={36} sx={{ color: '#2563EB' }} />
          <Typography variant="body2" sx={{ color: '#7A6069', fontWeight: 600 }}>
            {t('receipt.loading')}
          </Typography>
        </Box>
      )}

            {!showSkeleton && visibleReceipts.length === 0 && (
        <Box display="flex" flexDirection="column" alignItems="center" justifyContent="center" py={8} sx={{ border: '1px dashed #F5E1E5', borderRadius: '12px', bgcolor: '#ffffff' }}>
          <EmptyIcon sx={{ color: '#C4A3AF', fontSize: 48, mb: 1.5 }} />
          <Typography variant="body2" sx={{ color: '#7A6069', fontWeight: 700, textAlign: 'center', lineHeight: 1.6 }}>
            {t('receipt.empty')}
          </Typography>
        </Box>
      )}

            {hasVisibleReceipts && (
              <Box display="flex" flexDirection="column" gap={1.5} sx={{ opacity: isReceiptsLoading ? 0.55 : 1, transition: 'opacity 0.15s ease' }}>
                {visibleReceipts.map((item) => (
            <Accordion
              key={item.id}
              disableGutters
              elevation={0}
              sx={{
                border: '1px solid #F5E1E5',
                borderRadius: '8px !important',
                overflow: 'hidden',
                bgcolor: '#ffffff',
                '&:before': { display: 'none' }
              }}
            >
              <AccordionSummary
                expandIcon={<ExpandMoreIcon sx={{ color: '#2D1520' }} />}
                sx={{ px: 2.5, py: 0.5, '&.Mui-expanded': { bgcolor: '#F1F5FF' } }}
              >
                <Box display="flex" justifyContent="space-between" alignItems="center" width="100%" pr={2}>
                  <Typography variant="body1" sx={{ fontWeight: 800, color: '#2D1520' }}>
                    Order Number - {item.id}
                  </Typography>
                  <Typography variant="body1" sx={{ color: '#7A6069', fontWeight: 700 }}>
                    {parseDisplayTime(item.time)}
                  </Typography>
                </Box>
              </AccordionSummary>

              <AccordionDetails sx={{ px: 2.5, py: 3, borderTop: '1px solid #F5E1E5', bgcolor: '#ffffff' }}>
                <Grid container spacing={4}>
                  <Grid item xs={12} md={6} display="flex" flexDirection="column" gap={1.5}>
                    <Box display="flex" justifyContent="space-between">
                      <Typography variant="body2"                       sx={{ color: '#7A6069', fontWeight: 600 }}>{t('receipt.method')}</Typography>
                      <Typography variant="body2" sx={{ color: '#2D1520', fontWeight: 800 }}>
                                              {item.method === 'cash' ? t('receipt.cash') : t('receipt.mobile')}
                      </Typography>
                    </Box>

                    <Box display="flex" justifyContent="space-between">
                      <Typography variant="body2" sx={{ color: '#7A6069', fontWeight: 600 }}>{t('receipt.change')}</Typography>
                      <Typography variant="body2" sx={{ color: '#2D1520', fontWeight: 800 }}>
                        {item.change_returned.toLocaleString()} MMK
                      </Typography>
                    </Box>

                    <Box display="flex" justifyContent="space-between">
                      <Typography variant="body2"                       sx={{ color: '#7A6069', fontWeight: 600 }}>{t('receipt.mode')}</Typography>
                      <Typography variant="body2" sx={{ color: '#2D1520', fontWeight: 800 }}>
                                              {item.mode === 'full' ? t('receipt.fullPay') : t('receipt.splitPay')}
                      </Typography>
                    </Box>

                    <Box display="flex" justifyContent="space-between" pt={0.5}>
                      <Typography variant="body2" sx={{ color: '#7A6069', fontWeight: 600 }}>{t('receipt.paid')}</Typography>
                      <Typography variant="body2" sx={{ color: '#2D1520', fontWeight: 900 }}>
                        {item.paid.toLocaleString()} MMK
                      </Typography>
                    </Box>

                    {item.mode === 'split' && (item.total - item.paid) > 0 && (
                      <Box
                        display="flex"
                        justifyContent="space-between"
                        sx={{ bgcolor: '#FFF5F5', p: 1.5, borderRadius: '6px', border: '1px solid #FFE3E3' }}
                      >
                        <Typography variant="body2" sx={{ color: '#E53E3E', fontWeight: 700 }}>{t('receipt.remaining')}</Typography>
                        <Typography variant="body2" sx={{ color: '#E53E3E', fontWeight: 900 }}>
                          {(item.total - item.paid).toLocaleString()} MMK
                        </Typography>
                      </Box>
                    )}

                    {item.mode === 'split' && (item.total - item.paid) > 0 && onCollectBalance && (
                      <Button
                        fullWidth
                        variant="contained"
                        color="warning"
                        onClick={() => onCollectBalance(item.id, item.total - item.paid)}
                        sx={{
                          mb: 2,
                          bgcolor: '#ED8936',
                          fontWeight: 700,
                          textTransform: 'none',
                          borderRadius: '8px'
                        }}
                      >
                        {t('receipt.collectionTitle')}
                      </Button>
                    )}
                  </Grid>

                  <Grid item xs={12} md={6}>
                    <Typography variant="caption" sx={{ color: '#C4A3AF', fontWeight: 800, letterSpacing: '0.5px', display: 'block', mb: 1.5 }}>
                      {t('receipt.items')}
                    </Typography>

                    {item.items && item.items.length > 0 ? (
                      <Box display="flex" flexDirection="column" gap={1.5}>
                        {item.items.map((product, idx) => {
                          const parsedPrice = typeof product.price === 'string' ? parseFloat(product.price) : product.price
                          return (
                            <Box key={idx} display="flex" justifyContent="space-between" alignItems="flex-start">
                              <Box sx={{ maxWidth: '70%' }}>
                                <Typography variant="body2" sx={{ fontWeight: 700, color: '#2D1520', mb: 0.25 }}>
                                  {product.name}
                                </Typography>
                                <Typography variant="body2" sx={{ color: '#7A6069', display: 'block' }}>
                                  {parsedPrice.toLocaleString()} MMK × {product.quantity}
                                </Typography>
                              </Box>
                              <Typography variant="body2" sx={{ fontWeight: 800, color: '#2D1520', pt: 0.5 }}>
                                {(parsedPrice * product.quantity).toLocaleString()} MMK
                              </Typography>
                            </Box>
                          )
                        })}
                      </Box>
                    ) : (
                      <Typography variant="body2" sx={{ color: '#7A6069', fontStyle: 'italic' }}>
                        {t('receipt.itemsUnavailable')}
                      </Typography>
                    )}

                    <Divider sx={{ borderColor: '#F5E1E5', my: 2 }} />

                    <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
                      <Typography variant="body2" sx={{ fontWeight: 800, color: '#2D1520' }}>{t('receipt.total')}</Typography>
                      <Typography variant="subtitle1" sx={{ fontWeight: 900, color: '#2563EB' }}>
                        {item.total.toLocaleString()} MMK
                      </Typography>
                    </Box>

                    <Button
                      fullWidth
                      variant="contained"
                      disabled={printingId === item.id}
                      startIcon={printingId === item.id ? <CircularProgress size={16} color="inherit" /> : <PrintIcon />}
                      onClick={() => handlePrintReceiptJob(item.id)}
                      sx={{
                        bgcolor: '#2563EB',
                        color: '#ffffff',
                        fontWeight: 700,
                        textTransform: 'none',
                        boxShadow: 'none',
                        borderRadius: '8px',
                        py: 1,
                        '&:hover': { bgcolor: '#1D4ED8', boxShadow: 'none' },
                        '&.Mui-disabled': { bgcolor: '#93C5FD', color: '#ffffff' }
                      }}
                    >
                      {t('receipt.print')}
                    </Button>
                  </Grid>
                </Grid>
              </AccordionDetails>
            </Accordion>
          ))}
        </Box>
      )}
    </Box>
  )
}