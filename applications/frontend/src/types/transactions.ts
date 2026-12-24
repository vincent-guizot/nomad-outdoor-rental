import type { Address } from "./checkout";

export type TransactionType = "order" | "rental" | "return";

export interface OrderLine {
  productId: string;
  name: string;
  subtitle: string;
  image: string | null;
  qty: number;
  price: number;
  color?: string | null;
  size?: string | null;
}

export interface Order {
  id: string;
  userId: string;
  type: TransactionType;
  number: string;
  status: string;
  paymentStatus: string;
  items: OrderLine[];
  subtotal: number;
  discount: number;
  discountCode?: string | null;
  shipping: number;
  shippingMethod?: string | null;
  tax: number;
  total: number;
  paymentMethod: string;
  payment?: {
    method: string;
    brand?: string;
    last4?: string;
    virtualAccount?: string;
    status: string;
  };
  shippingAddress: Address | null;
  rental?: {
    pickupDate: string;
    returnDate: string;
    /** Jumlah malam. */
    days: number;
    deliveryMethod?: string | null;
    pickupWindow?: string | null;
    deposit?: number | null;
    depositWaived?: boolean | null;
  } | null;
  refundAmount?: number | null;
  cancellationFee?: number | null;
  createdAt: string;
  deliveredAt?: string | null;
  completedAt?: string | null;
  refundedAt?: string | null;
  cancelledAt?: string | null;
  notes?: string | null;
  reason?: string | null;
}

export interface Transaction extends Order {
  itemCount: number;
  display: {
    label: string;
    tone: "success" | "warning" | "info" | "neutral";
    note: string;
    noteDate: string | null;
  };
}

export interface TransactionDetail extends Transaction {
  timeline: { label: string; date: string | null; done: boolean }[];
  related: Transaction | null;
  /** Hanya untuk sewa yang masih upcoming: gratis sebelum batas waktu, setelahnya malam pertama tidak dikembalikan. */
  cancellation: {
    free: boolean;
    deadline: string;
    fee: number;
    refund: number;
  } | null;
  actions: { cancel: boolean; return: boolean };
}

export interface TransactionSummary {
  period: string;
  totalOrders: number;
  totalSpent: number;
  activeRentals: number;
  totalRentals: number;
  returns: number;
  cancelled: number;
}

export interface ActivityEvent {
  orderId: string;
  title: string;
  date: string;
  item: string;
  image: string | null;
}
