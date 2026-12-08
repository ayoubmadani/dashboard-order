import {
  PanelTop, PanelBottom, Image, ShieldCheck, Boxes, LayoutGrid, ShoppingBag, Square, Columns2, Rows3, Type, Heading,
  MousePointerClick, Star, MoveVertical, Minus, Truck, Banknote, BadgeCheck, Headphones, RotateCcw, Gift, Heart, Clock, MapPin, Phone,
  Grid2x2, Package, FileText, List, Copyright, Store, Menu, ShoppingCart, Search, PanelRightOpen, AlignStartVertical, AlignCenterVertical, AlignEndVertical, AlignStartHorizontal, AlignCenterHorizontal,
  AlignEndHorizontal, StretchHorizontal, StretchVertical, AlignHorizontalSpaceBetween, AlignVerticalSpaceBetween,
} from 'lucide-react'

const MAP = {
  PanelTop, PanelBottom, Image, ShieldCheck, Boxes, LayoutGrid, ShoppingBag, Square, Columns2, Rows3, Type, Heading,
  MousePointerClick, Star, MoveVertical, Minus, Truck, Banknote, BadgeCheck, Headphones, RotateCcw, Gift, Heart, Clock, MapPin, Phone,
  Package, FileText, List, Copyright, Store, Menu, ShoppingCart, Search, PanelRightOpen, AlignStartVertical, AlignCenterVertical, AlignEndVertical, AlignStartHorizontal, AlignCenterHorizontal,
  AlignEndHorizontal, StretchHorizontal, StretchVertical, AlignHorizontalSpaceBetween, AlignVerticalSpaceBetween,
}
export const lucide = (name) => MAP[name] || Square

// أيقونة العقدة في الشجرة: الحاوية حسب اتجاهها
export const nodeIcon = (node, def) =>
  node.type === 'container'
    ? ({ row: Columns2, grid: Grid2x2 }[node.settings?.direction] ?? Rows3)
    : lucide(def?.icon)
