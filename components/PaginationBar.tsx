"use client"

import { Box, IconButton, Typography, CircularProgress } from "@mui/material"
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft"
import ChevronRightIcon from "@mui/icons-material/ChevronRight"

interface PaginationBarProps {
  page: number
  totalPages: number | null
  totalItems?: number | null
  limit: number
  /** Fallback signal when the backend skips COUNT (filtered search) and totalPages is unknown. */
  hasNextPage?: boolean
  loading?: boolean
  onPageChange: (page: number) => void
}

export default function PaginationBar({
  page,
  totalPages,
  totalItems,
  limit,
  hasNextPage = false,
  loading = false,
  onPageChange,
}: PaginationBarProps) {
  const safePage = Math.max(page, 1)
  const unknownTotal = !totalPages || totalPages < 1

  // When the backend skips COUNT (active search) we only know hasNextPage, so fall back to a
  // prev/next-only bar instead of hiding pagination entirely.
  if (unknownTotal && !hasNextPage && safePage <= 1) return null

  const lastKnownPage = unknownTotal ? safePage + (hasNextPage ? 1 : 0) : totalPages
    const displayPage = unknownTotal ? safePage : Math.min(safePage, lastKnownPage)
    const canPrev = displayPage > 1 && !loading
    const canNext = displayPage < lastKnownPage && !loading

  const arrowSx = (enabled: boolean) => ({
      width: 44,
      height: 44,
      borderRadius: "4px",
    border: "1px solid #F5E1E5",
    bgcolor: "#ffffff",
    color: enabled ? "#2D1520" : "#D9C8CE",
      transition: "background-color 120ms ease, border-color 120ms ease",
      "&:hover": { bgcolor: enabled ? "#F1F5FF" : "#ffffff", borderColor: enabled ? "#2563EB" : "#F5E1E5" },
    "&.Mui-disabled": { border: "1px solid #F5E1E5", color: "#D9C8CE" },
  })

    // Fixed-width counter keeps the bar from shifting as the page number grows.
    const counter = unknownTotal
      ? `${displayPage}`
      : `${displayPage.toLocaleString()} / ${lastKnownPage.toLocaleString()}`

  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
          justifyContent: "center",
          gap: 1.25,
        pt: 2.5,
        pb: 1,
      }}
    >
          <IconButton
            aria-label="Previous page"
            onClick={() => onPageChange(displayPage - 1)}
            disabled={!canPrev}
            sx={arrowSx(canPrev)}
          >
            <ChevronLeftIcon sx={{ fontSize: 22 }} />
          </IconButton>

          <Box
            sx={{
              minWidth: 132,
              height: 44,
              px: 2,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 1,
              borderRadius: "4px",
              border: "1px solid #F5E1E5",
              bgcolor: "#ffffff",
            }}
          >
            {loading ? (
              <CircularProgress size={14} thickness={5} sx={{ color: "#2563EB" }} />
            ) : (
              <Typography
                sx={{
                  fontWeight: 700,
                  fontSize: "0.86rem",
                  color: "#2D1520",
                  fontVariantNumeric: "tabular-nums",
                  whiteSpace: "nowrap",
                  lineHeight: 1,
                }}
              >
                {counter}
              </Typography>
        )}
      </Box>

          <IconButton
            aria-label="Next page"
            onClick={() => onPageChange(displayPage + 1)}
            disabled={!canNext}
            sx={arrowSx(canNext)}
          >
            <ChevronRightIcon sx={{ fontSize: 22 }} />
          </IconButton>
    </Box>
  )
}
