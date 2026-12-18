import { useState, useRef, useCallback, memo, ChangeEvent } from "react"
import { useAppState, Product } from "../lib/store"
import {
  Box,
  Typography,
  TextField,
  Avatar,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Divider,
  CircularProgress,
  Select,
  MenuItem,
  Switch,
  FormControlLabel,
  IconButton,
  Checkbox,
} from "@mui/material"
import AddIcon from "@mui/icons-material/Add"
import DeleteIcon from "@mui/icons-material/Delete"
import CloudUploadIcon from "@mui/icons-material/CloudUploadOutlined"
import NoticeDialog, { type NoticeSeverity } from "./NoticeDialog"
import { useT } from "@/lib/i18n"

export interface UnitFormRow {
  unit_name: string
  unit_role: 'base' | 'secondary' | 'retail' | 'wholesale'
  conversion_factor: string
  price: string
  is_default_sale: boolean
}

export interface ProductFormData {
  name: string
  price: string
  stock: string
  category: string
  sku: string
  has_unit_conversion: boolean
  base_unit_name: string
  base_is_default_sale: boolean
  units: UnitFormRow[]
}

export const defaultFormData: ProductFormData = {
  name: "",
  price: "",
  stock: "",
  category: "",
  sku: "",
  has_unit_conversion: false,
  base_unit_name: "",
  base_is_default_sale: false,
  units: [],
}

const UNIT_ROLE_KEYS: Record<Exclude<UnitFormRow['unit_role'], 'base'>, string> = {
  secondary: 'inventory.unitRoleSecondary',
  retail: 'inventory.unitRoleRetail',
  wholesale: 'inventory.unitRoleWholesale',
}

function getFullImageUrl(imageUrl: string | null | undefined) {
  if (!imageUrl) return null
  const backendUrl = process.env.NEXT_PUBLIC_API_URL || "https://pos.orbitdigitalsolution.com"
  const cleanBackendUrl = backendUrl.endsWith("/") ? backendUrl.slice(0, -1) : backendUrl
  const cleanImagePath = imageUrl.startsWith("/") ? imageUrl : `/${imageUrl}`
  return `${cleanBackendUrl}${cleanImagePath}`
}

function buildFormFromProduct(product: Product): ProductFormData {
  return {
    name: product.name,
    price: Math.floor(product.price).toString(),
    stock: Math.floor(product.stock).toString(),
    category: product.category || "",
    sku: product.sku || "",
    has_unit_conversion: Number(product.has_unit_conversion) === 1,
    base_unit_name: product.base_unit_name || "",
    base_is_default_sale: (product.units || []).some(
      (unit) => unit.unit_role === 'base' && Number(unit.is_default_sale) === 1
    ),
    units: (product.units || [])
      .filter((unit) => unit.unit_role !== 'base')
      .map((unit) => ({
        unit_name: unit.unit_name,
        unit_role: unit.unit_role,
        conversion_factor: String(unit.conversion_factor),
        price: unit.price === null || unit.price === undefined ? "" : String(unit.price),
        is_default_sale: Number(unit.is_default_sale) === 1,
      })),
  }
}

interface ProductImagePickerProps {
  imagePreview: string | null
  isSubmitting: boolean
  fileInputRef: React.RefObject<HTMLInputElement | null>
  handleFileChange: (e: ChangeEvent<HTMLInputElement>) => void
  onCamera: () => void
  onGallery: () => void
}

// Memoised so keystrokes in the product form never re-render the image preview.
const ProductImagePicker = memo(function ProductImagePicker({
  imagePreview,
  isSubmitting,
  fileInputRef,
  handleFileChange,
  onCamera,
  onGallery,
}: ProductImagePickerProps) {
  const t = useT()

  return (
    <Box sx={{ width: { xs: "100%", sm: 208 }, flexShrink: 0, display: "flex", flexDirection: "column", gap: 1.5 }}>
      <Avatar
        src={imagePreview || undefined}
        variant="square"
        sx={{ width: "100%", height: 148, borderRadius: "6px", bgcolor: "#ffffff", border: "1px solid #F5E1E5", color: "#C4A3AF" }}
      >
        {!imagePreview && <CloudUploadIcon sx={{ fontSize: 34 }} />}
      </Avatar>

      <input
        type="file"
        accept="image/*"
        ref={fileInputRef}
        style={{ display: "none" }}
        onChange={handleFileChange}
        disabled={isSubmitting}
      />
      <input
        type="file"
        accept="image/*"
        capture="environment"
        id="camera-only-input"
        style={{ display: "none" }}
        onChange={handleFileChange}
        disabled={isSubmitting}
      />

      <Box sx={{ display: "flex", gap: 1.25 }}>
        <Button
          fullWidth
          variant="outlined"
          disabled={isSubmitting}
          onClick={onCamera}
          sx={{
            color: "#2D1520",
            borderColor: "#F5E1E5",
            textTransform: "none",
            fontWeight: 700,
            fontSize: "0.8rem",
            borderRadius: "6px",
            height: 38,
            "&:hover": { borderColor: "#2563EB", bgcolor: "#F1F5FF" }
          }}
        >
          {t('inventory.camera', 'Camera')}
        </Button>
        <Button
          fullWidth
          variant="outlined"
          disabled={isSubmitting}
          onClick={onGallery}
          sx={{
            color: "#2563EB",
            borderColor: "#F5E1E5",
            textTransform: "none",
            fontWeight: 700,
            fontSize: "0.8rem",
            borderRadius: "6px",
            height: 38,
            "&:hover": { borderColor: "#2563EB", bgcolor: "#EBF2FF" }
          }}
        >
          {t('inventory.gallery', 'Gallery')}
        </Button>
      </Box>
    </Box>
  )
})

interface UnitRowCardProps {
  index: number
  unit: UnitFormRow
  baseUnitName: string
  isSubmitting: boolean
  onPatch: (index: number, patch: Partial<UnitFormRow>) => void
  onRemove: (index: number) => void
  onToggleDefault: (index: number) => void
}

/** Memoised row: typing in one unit keeps every other unit card untouched. */
const UnitRowCard = memo(function UnitRowCard({
  index,
  unit,
  baseUnitName,
  isSubmitting,
  onPatch,
  onRemove,
  onToggleDefault,
}: UnitRowCardProps) {
  const t = useT()

  return (
    <Box sx={{ border: '1px solid #F5E1E5', borderRadius: '6px', p: 1.5, mb: 1.25, bgcolor: '#ffffff' }}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
        <Typography sx={{ fontWeight: 800, color: '#2D1520', fontSize: '0.75rem', letterSpacing: '0.02em' }}>
          {t('inventory.unitCardTitle').replace('{n}', String(index + 1))}
        </Typography>
        <IconButton
          onClick={() => onRemove(index)}
          disabled={isSubmitting}
          size="small"
          sx={{ color: '#E53E3E', borderRadius: '4px', p: 0.4, '&:hover': { bgcolor: '#FFF5F5' } }}
          aria-label={t('inventory.unitRemove')}
        >
          <DeleteIcon sx={{ fontSize: 18 }} />
        </IconButton>
      </Box>

      <TextField
        label={t('inventory.unitName')}
        value={unit.unit_name}
        onChange={(e) => onPatch(index, { unit_name: e.target.value })}
        placeholder={t('inventory.unitNameHint')}
        size="small"
        required
        fullWidth
        disabled={isSubmitting}
        sx={{ mb: 1.25 }}
      />

      <Typography sx={{ fontWeight: 700, color: '#7A6069', fontSize: '0.7rem', mb: 0.5 }}>
        {t('inventory.unitRole')}
      </Typography>
      <Select
        value={unit.unit_role}
        onChange={(e) => onPatch(index, { unit_role: e.target.value as UnitFormRow['unit_role'] })}
        size="small"
        fullWidth
        disabled={isSubmitting}
        sx={{ fontSize: '0.85rem', fontWeight: 600, borderRadius: '4px', bgcolor: '#ffffff', mb: 1.25 }}
      >
        {(Object.keys(UNIT_ROLE_KEYS) as Array<keyof typeof UNIT_ROLE_KEYS>).map((role) => (
          <MenuItem key={role} value={role} sx={{ fontSize: '0.85rem', fontWeight: 600 }}>
            {t(UNIT_ROLE_KEYS[role])}
          </MenuItem>
        ))}
      </Select>

      <Typography sx={{ fontWeight: 700, color: '#7A6069', fontSize: '0.7rem', mb: 0.5 }}>
        {t('inventory.conversionLabel')} *
      </Typography>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, mb: 1.25 }}>
        <Typography sx={{ fontWeight: 800, color: '#2D1520', fontSize: '0.8rem' }}>1</Typography>
        <Box
          sx={{
            px: 1,
            height: 36,
            minWidth: 56,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            border: '1px solid #F5E1E5',
            borderRadius: '4px',
            bgcolor: '#F1F5FF',
          }}
        >
          <Typography sx={{ fontWeight: 800, color: unit.unit_name.trim() ? '#2563EB' : '#A88F98', fontSize: '0.78rem', whiteSpace: 'nowrap' }}>
            {unit.unit_name.trim() || t('inventory.unitName')}
          </Typography>
        </Box>
        <Typography sx={{ fontWeight: 800, color: '#2D1520', fontSize: '0.8rem' }}>=</Typography>
        <TextField
          type="number"
          value={unit.conversion_factor}
          onChange={(e) => onPatch(index, { conversion_factor: e.target.value })}
          size="small"
          required
          disabled={isSubmitting}
          inputProps={{ min: 0, step: 'any', 'aria-label': t('inventory.unitFactor') }}
          sx={{ width: 84, '& input': { textAlign: 'center', fontWeight: 800, fontSize: '0.85rem' } }}
        />
        <Box
          sx={{
            flex: 1,
            minWidth: 0,
            px: 1,
            height: 36,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            border: '1px solid #F5E1E5',
            borderRadius: '4px',
            bgcolor: '#F1F5FF',
          }}
        >
          <Typography noWrap sx={{ fontWeight: 800, color: baseUnitName.trim() ? '#2563EB' : '#A88F98', fontSize: '0.78rem' }}>
            {baseUnitName.trim() || t('inventory.baseUnitName')}
          </Typography>
        </Box>
      </Box>

      <TextField
        label={t('inventory.unitPrice')}
        type="number"
        value={unit.price}
        onChange={(e) => onPatch(index, { price: e.target.value })}
        placeholder={t('inventory.unitPriceHint').replace(
          '{factor}',
          (Number(unit.conversion_factor) || 1).toString()
        )}
        size="small"
        fullWidth
        disabled={isSubmitting}
        inputProps={{ min: 0, step: 'any' }}
        sx={{ mb: 0.75 }}
      />

      <FormControlLabel
        control={
          <Checkbox
            checked={unit.is_default_sale}
            onChange={() => onToggleDefault(index)}
            disabled={isSubmitting}
            size="small"
            sx={{ color: '#DCC6CC', '&.Mui-checked': { color: '#2563EB' }, p: 0.5, mr: 0.75 }}
          />
        }
        label={
          <Typography sx={{ fontWeight: 700, color: '#7A6069', fontSize: '0.75rem' }}>
            {t('inventory.unitDefault')}
          </Typography>
        }
        sx={{ m: 0 }}
      />
    </Box>
  )
})

interface ProductFormDialogProps {
  open: boolean
  editItem: Product | null
  onClose: () => void
  onSaved: () => void
}

export default function ProductFormDialog({ open, editItem, onClose, onSaved }: ProductFormDialogProps) {
  const { createProduct, updateProduct } = useAppState()
  const t = useT()

  // Form state lives here, so a keystroke re-renders only the dialog contents.
    // The parent remounts this component via `key` when the dialog opens, so the
    // initial state is already correct — no prefill effect, no extra render pass.
    const [form, setForm] = useState<ProductFormData>(() => (editItem ? buildFormFromProduct(editItem) : defaultFormData))
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
    const [imagePreview, setImagePreview] = useState<string | null>(() => (editItem ? getFullImageUrl(editItem.image_url) : null))
  const [notice, setNotice] = useState<{ open: boolean; message: string; severity: NoticeSeverity }>({
    open: false,
    message: "",
    severity: "success",
  })

  const fileInputRef = useRef<HTMLInputElement>(null)

    const updateField = useCallback(
      (key: keyof ProductFormData) => (e: ChangeEvent<HTMLInputElement>) => {
        setForm((prev) => ({ ...prev, [key]: e.target.value }))
      },
      []
    )

  const handleFileChange = useCallback((e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0]
      setSelectedFile(file)
      setImagePreview(URL.createObjectURL(file))
    }
  }, [])

  const handleCamera = useCallback(() => document.getElementById("camera-only-input")?.click(), [])
  const handleGallery = useCallback(() => fileInputRef.current?.click(), [])

  const toggleUnitConversion = useCallback((e: ChangeEvent<HTMLInputElement>) => {
    const enabled = e.target.checked
    setForm((prev) => ({ ...prev, has_unit_conversion: enabled }))
  }, [])

  const updateBaseUnitName = useCallback((e: ChangeEvent<HTMLInputElement>) => {
    setForm((prev) => ({ ...prev, base_unit_name: e.target.value }))
  }, [])

  const toggleBaseDefault = useCallback((e: ChangeEvent<HTMLInputElement>) => {
    const checked = e.target.checked
    setForm((prev) => ({
      ...prev,
      base_is_default_sale: checked,
      // Only one unit may be the default, so the base toggle clears the others.
      units: checked ? prev.units.map((unit) => ({ ...unit, is_default_sale: false })) : prev.units,
    }))
  }, [])

  const updateUnitRow = useCallback((index: number, patch: Partial<UnitFormRow>) => {
    setForm((prev) => ({
      ...prev,
      units: prev.units.map((unit, i) => (i === index ? { ...unit, ...patch } : unit)),
    }))
  }, [])

  const toggleUnitDefault = useCallback((index: number) => {
    setForm((prev) => ({
      ...prev,
      base_is_default_sale: false,
      units: prev.units.map((unit, i) => ({ ...unit, is_default_sale: i === index ? !unit.is_default_sale : false })),
    }))
  }, [])

  const addUnitRow = useCallback(() => {
    setForm((prev) => ({
      ...prev,
      units: [...prev.units, { unit_name: "", unit_role: 'secondary', conversion_factor: "1", price: "", is_default_sale: false }],
    }))
  }, [])

  const removeUnitRow = useCallback((index: number) => {
    setForm((prev) => ({ ...prev, units: prev.units.filter((_, i) => i !== index) }))
  }, [])

  const closeDialog = useCallback(() => {
    if (isSubmitting) return
    onClose()
  }, [isSubmitting, onClose])

  const handleSave = useCallback(async () => {
    if (!form.name.trim() || !form.price || !form.stock) {
      setNotice({ open: true, message: t('inventory.toastIncomplete'), severity: "error" })
      return
    }

    if (form.has_unit_conversion) {
      if (!form.base_unit_name.trim()) {
        setNotice({ open: true, message: t('inventory.unitRequired'), severity: "error" })
        return
      }
      const invalidRow = form.units.find((unit) => {
        const factor = Number(unit.conversion_factor)
        if (!unit.unit_name.trim()) return true
        return !Number.isFinite(factor) || factor <= 0
      })
      if (invalidRow) {
        setNotice({ open: true, message: t('inventory.unitFactorInvalid'), severity: "error" })
        return
      }
    }

    setIsSubmitting(true)

    const formData = new FormData()
    formData.append("name", form.name.trim())
    formData.append("price", form.price)
    formData.append("stock", form.stock)
    formData.append("category", form.category.trim())

    if (form.sku.trim()) {
      formData.append("sku", form.sku.trim())
    }

    formData.append("has_unit_conversion", form.has_unit_conversion ? "1" : "0")
    if (form.has_unit_conversion) {
      const baseName = form.base_unit_name.trim()
      const extraUnits = form.units
        .filter((unit) => unit.unit_name.trim() !== "")
        .map((unit, index) => ({
          unit_name: unit.unit_name.trim(),
          unit_role: unit.unit_role,
          conversion_factor: Number(unit.conversion_factor),
          price: unit.price.trim() === "" ? null : Number(unit.price),
          is_default_sale: unit.is_default_sale ? 1 : 0,
          sort_order: index + 1,
        }))

      formData.append("base_unit_name", baseName)
      formData.append("units", JSON.stringify([
        {
          unit_name: baseName,
          unit_role: 'base',
          conversion_factor: 1,
          price: null,
          is_default_sale: form.base_is_default_sale ? 1 : 0,
          sort_order: 0,
        },
        ...extraUnits,
      ]))
    } else {
      formData.append("units", JSON.stringify([]))
    }

    if (selectedFile) {
      formData.append("image", selectedFile)
    }

    try {
      const targetId = editItem ? (editItem._id || editItem.id) : null

      if (targetId) {
        await updateProduct(targetId, formData)
        setNotice({ open: true, message: t('inventory.toastUpdated'), severity: "success" })
      } else {
        await createProduct(formData)
        setNotice({ open: true, message: t('inventory.toastCreated'), severity: "success" })
      }

      onClose()
      onSaved()
    } catch (error) {
      setNotice({ open: true, message: t('inventory.toastFailed'), severity: "error" })
    } finally {
      setIsSubmitting(false)
    }
  }, [form, selectedFile, editItem, createProduct, updateProduct, onClose, onSaved, t])

  return (
    <>
      <Dialog
        open={open}
        onClose={closeDialog}
        fullWidth
        maxWidth="md"
        PaperProps={{ sx: { boxShadow: "none", border: "1px solid #F5E1E5", borderRadius: "6px" } }}
      >
        <DialogTitle sx={{ fontWeight: 800, color: "#2D1520", fontSize: "1.15rem", px: 4, pt: 3, pb: 1.5 }}>
          {editItem ? t('inventory.editProduct') : t('inventory.newProduct')}
        </DialogTitle>
        <Divider />
        <DialogContent sx={{ px: 4, pt: 3, pb: 1, maxHeight: { md: '72vh' } }}>
          <Box sx={{ display: "flex", flexDirection: { xs: "column", sm: "row" }, gap: 3.5 }}>
            {/* Image picker is isolated in a memo so typing in the fields never re-renders the preview */}
            <ProductImagePicker
              imagePreview={imagePreview}
              isSubmitting={isSubmitting}
              fileInputRef={fileInputRef}
              handleFileChange={handleFileChange}
              onCamera={handleCamera}
              onGallery={handleGallery}
            />

            <Box sx={{ display: "flex", flexDirection: "column", gap: 2.25, flex: 1, minWidth: 0 }}>
              <TextField
                autoFocus
                label={t('inventory.nameLabel')}
                value={form.name}
                onChange={updateField('name')}
                fullWidth
                required
                size="medium"
                disabled={isSubmitting}
              />
              <Box sx={{ display: "flex", gap: 2.25 }}>
                <TextField label={t('inventory.valueLabel')} type="number" value={form.price} onChange={updateField('price')} fullWidth required size="medium" disabled={isSubmitting} />
                <TextField label={t('inventory.qtyLabel')} type="number" value={form.stock} onChange={updateField('stock')} fullWidth required size="medium" disabled={isSubmitting} />
              </Box>
              <TextField label={t('inventory.categoryLabel')} value={form.category} onChange={updateField('category')} fullWidth size="medium" disabled={isSubmitting} />
              <TextField label={t('inventory.skuLabel')} value={form.sku} onChange={updateField('sku')} fullWidth size="medium" disabled={isSubmitting} placeholder={t('inventory.skuHint')} />

              <Box sx={{ borderTop: '1px solid #F5E1E5', pt: 1.5 }}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={form.has_unit_conversion}
                      onChange={toggleUnitConversion}
                      disabled={isSubmitting}
                      size="small"
                      sx={{
                        '& .MuiSwitch-switchBase.Mui-checked': { color: '#2563EB' },
                        '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': { bgcolor: '#2563EB' }
                      }}
                    />
                  }
                  label={
                    <Box>
                      <Typography sx={{ fontWeight: 800, color: '#2D1520', fontSize: '0.9rem' }}>
                        {t('inventory.unitToggle')}
                      </Typography>
                      <Typography sx={{ fontWeight: 600, color: '#7A6069', fontSize: '0.75rem' }}>
                        {t('inventory.unitToggleHint')}
                      </Typography>
                    </Box>
                  }
                  sx={{ m: 0, alignItems: 'flex-start', '& .MuiFormControlLabel-label': { mt: 0.25 } }}
                />
              </Box>

              {form.has_unit_conversion && (
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.75 }}>
                  <Box>
                    <Typography sx={{ fontWeight: 800, color: '#2D1520', fontSize: '0.8rem', mb: 2 }}>
                      {t('inventory.baseUnitSection')}
                    </Typography>
                    <TextField
                      label={t('inventory.baseUnitName')}
                      value={form.base_unit_name}
                      onChange={updateBaseUnitName}
                      placeholder={t('inventory.baseUnitHint')}
                      size="small"
                      required
                      fullWidth
                      disabled={isSubmitting}
                    />
                    <FormControlLabel
                      control={
                        <Checkbox
                          checked={form.base_is_default_sale}
                          onChange={toggleBaseDefault}
                          disabled={isSubmitting}
                          size="small"
                          sx={{ color: '#DCC6CC', '&.Mui-checked': { color: '#2563EB' }, p: 0.5, mr: 0.75 }}
                        />
                      }
                      label={
                        <Typography sx={{ fontWeight: 700, color: '#7A6069', fontSize: '0.75rem' }}>
                          {t('inventory.baseDefaultLabel')}
                        </Typography>
                      }
                      sx={{ m: 0, mt: 0.75 }}
                    />
                  </Box>

                  <Box sx={{ borderTop: '1px solid #F5E1E5', pt: 1.5 }}>
                    <Typography sx={{ fontWeight: 800, color: '#2D1520', fontSize: '0.8rem', mb: 1 }}>
                      {t('inventory.unitsTitle')}
                    </Typography>

                    {form.units.length === 0 && (
                      <Typography sx={{ fontWeight: 600, color: '#A88F98', fontSize: '0.75rem', mb: 1 }}>
                        {t('inventory.unitsEmpty')}
                      </Typography>
                    )}

                    {form.units.map((unit, index) => (
                      <UnitRowCard
                        key={`unit-row-${index}`}
                        index={index}
                        unit={unit}
                        baseUnitName={form.base_unit_name}
                        isSubmitting={isSubmitting}
                        onPatch={updateUnitRow}
                        onRemove={removeUnitRow}
                        onToggleDefault={toggleUnitDefault}
                      />
                    ))}

                    <Button
                      onClick={addUnitRow}
                      disabled={isSubmitting}
                      startIcon={<AddIcon />}
                      fullWidth
                      sx={{
                        mt: 0.5,
                        borderRadius: '6px',
                        border: '1px dashed #DCC6CC',
                        color: '#2563EB',
                        fontWeight: 800,
                        textTransform: 'none',
                        px: 2,
                        height: 38,
                        '&:hover': { borderColor: '#2563EB', bgcolor: '#F1F5FF' }
                      }}
                    >
                      {t('inventory.unitAdd')}
                    </Button>
                  </Box>
                </Box>
              )}
            </Box>
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 4, pb: 3, pt: 2.5, gap: 1.5 }}>
          <Button onClick={closeDialog} disabled={isSubmitting} sx={{ color: "#7A6069", fontWeight: 700, textTransform: "none", borderRadius: "6px", px: 2.5 }}>
            {t('common.cancel')}
          </Button>
          <Button variant="contained" onClick={handleSave} disabled={isSubmitting} sx={{ bgcolor: "#2563EB", color: "#ffffff", boxShadow: "none", fontWeight: 700, textTransform: "none", borderRadius: "6px", px: 3, height: 42, "&:hover": { bgcolor: "#1D4ED8" } }}>
            {isSubmitting ? <CircularProgress size={24} sx={{ color: "white" }} /> : (editItem ? t('inventory.save') : t('inventory.add'))}
          </Button>
        </DialogActions>
      </Dialog>

      <NoticeDialog
        open={notice.open}
        message={notice.message}
        severity={notice.severity}
        onClose={() => setNotice((prev) => ({ ...prev, open: false }))}
      />
    </>
  )
}