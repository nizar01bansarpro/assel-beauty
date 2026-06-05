import { create } from 'zustand'
import { v4 as uuidv4 } from 'uuid'

export interface CartItem {
  cartItemId: string
  productId: string
  slug: string
  nameAr: string
  offerId: string
  offerLabelAr: string
  quantity: number
  unitPriceMad: number
  totalPriceMad: number
  isUpsell: boolean
}

interface CartState {
  items: CartItem[]
  isOpen: boolean
  addOffer: (item: Omit<CartItem, 'cartItemId' | 'isUpsell'>) => void
  addUpsell: (item: Omit<CartItem, 'cartItemId' | 'isUpsell'>) => void
  removeItem: (cartItemId: string) => void
  clearCart: () => void
  openCart: () => void
  closeCart: () => void
  totalMad: () => number
  itemCount: () => number
}

export const useCartStore = create<CartState>((set, get) => ({
  items: [],
  isOpen: false,

  addOffer: (item) => {
    set((state) => {
      const existing = state.items.find(
        (i) => i.productId === item.productId && i.offerId === item.offerId && !i.isUpsell
      )
      if (existing) {
        return {
          items: state.items.map((i) =>
            i.cartItemId === existing.cartItemId
              ? {
                  ...i,
                  quantity: item.quantity,
                  totalPriceMad: item.totalPriceMad,
                }
              : i
          ),
        }
      }
      const newItems = state.items.filter(
        (i) => i.productId !== item.productId || i.isUpsell
      )
      return {
        items: [
          ...newItems,
          { ...item, cartItemId: uuidv4(), isUpsell: false },
        ],
      }
    })
  },

  addUpsell: (item) => {
    set((state) => {
      const alreadyUpsell = state.items.find(
        (i) => i.productId === item.productId && i.isUpsell
      )
      if (alreadyUpsell) return state
      return {
        items: [
          ...state.items,
          { ...item, cartItemId: uuidv4(), isUpsell: true },
        ],
      }
    })
  },

  removeItem: (cartItemId) => {
    set((state) => ({
      items: state.items.filter((i) => i.cartItemId !== cartItemId),
    }))
  },

  clearCart: () => set({ items: [] }),

  openCart: () => set({ isOpen: true }),

  closeCart: () => set({ isOpen: false }),

  totalMad: () => get().items.reduce((sum, i) => sum + i.totalPriceMad, 0),

  itemCount: () => get().items.reduce((sum, i) => sum + i.quantity, 0),
}))
