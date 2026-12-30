export type Role = 'ADMIN' | 'BARBER' | 'CUSTOMER'

export type EstablishmentRequestStatus = 'NONE' | 'PENDING' | 'APPROVED' | 'REJECTED'

export interface Establishment {
  slug: string
  name: string
  role: 'OWNER' | 'ADMIN' | 'BARBER'
}

export interface User {
  id: string
  name: string
  email?: string | null
  username?: string | null
  phone?: string | null
  telegramId?: string | null
  noShowCount?: number
  role: Role
  /** Administrador da plataforma: aprova quem pode cadastrar um estabelecimento. */
  platformAdmin?: boolean
  establishmentRequest?: EstablishmentRequestStatus
  establishmentRequestNote?: string | null
  establishments?: Establishment[]
}

export interface AdminOverview {
  users: number
  barbershops: number
  pendingRequests: number
  activeSubscriptions: number
}

export interface AdminUser {
  id: string
  name: string
  email: string | null
  username: string | null
  role: Role
  platformAdmin: boolean
  establishmentRequest: EstablishmentRequestStatus
  establishmentRequestNote: string | null
  establishmentRequestedAt: string | null
  establishmentDecidedAt: string | null
  createdAt: string
  memberships: Array<{ role: Establishment['role']; barbershop: { slug: string; name: string } }>
}

export interface AdminBarbershop {
  id: string
  slug: string
  name: string
  address: string | null
  subscriptionStatus: string
  createdAt: string
  owner: { name: string; email: string | null } | null
  appointments: number
  services: number
}

export interface NewEstablishment {
  name: string
  slug: string
  address?: string
}

export interface Barber extends User {
  role: 'ADMIN' | 'BARBER'
  specialty: string
  available?: boolean
  unavailableReason?: 'folga' | 'ausência' | 'fora da escala' | 'agenda cheia' | null
  slotCount?: number
  firstAvailableTime?: string | null
  nextAvailableDate?: string | null
}

export interface Service {
  id: string
  name: string
  duration: number
  price: number
  active?: boolean
}

export type AppointmentStatus = 'PENDING' | 'CONFIRMED' | 'CANCELLED' | 'DONE' | 'NO_SHOW'

export interface Appointment {
  id: string
  userId: string
  barberId: string
  serviceId: string
  walkInQueueId?: string | null
  customerSubscriptionId?: string | null
  recurringBookingId?: string | null
  scheduledAt: string
  status: AppointmentStatus
  paymentStatus: 'NOT_REQUIRED' | 'PENDING' | 'APPROVED' | 'REJECTED' | 'REFUNDED'
  paymentExpiresAt: string | null
  paymentAmount: number
  commission: number
  depositRetained?: boolean
  clientConfirmed?: boolean
  arrivedAt?: string | null
  reminders?: AppointmentReminder[]
  cancellation?: AppointmentCancellation | null
  user: User
  barber: Barber
  service: Service
}

export interface AppointmentReminder {
  kind: '24h' | '2h'
  channel: 'telegram'
  sentAt: string
  deliveredOk: boolean
  error: string | null
}

export interface MembershipPlan {
  id: string
  name: string
  priceCents: number
  intervalDays: number
  includedVisits: number
  serviceIds: string[]
  active: boolean
}

export interface CustomerSubscription {
  id: string
  userId: string
  status: 'ACTIVE' | 'PAST_DUE' | 'CANCELLED'
  currentPeriodStart: string
  currentPeriodEnd: string
  visitsUsed: number
  plan: MembershipPlan
  user?: Pick<User, 'id' | 'name' | 'email' | 'phone'>
}

export interface RecurringBookingOccurrence {
  id: string
  scheduledAt: string
  status: 'CREATED' | 'PENDING'
  reason: string | null
}

export interface RecurringBooking {
  id: string
  subscriptionId: string
  userId: string
  barberId: string
  serviceIds: string[]
  weekday: number
  time: string
  active: boolean
  user?: Pick<User, 'id' | 'name'>
  barber?: Pick<User, 'id' | 'name'>
  subscription?: CustomerSubscription
  occurrences: RecurringBookingOccurrence[]
}

export interface NewMembershipPlan {
  name: string
  priceCents: number
  intervalDays: number
  includedVisits: number
  serviceIds: string[]
  active?: boolean
}

export interface NewRecurringBooking {
  subscriptionId: string
  userId?: string
  barberId: string
  serviceIds: string[]
  weekday: number
  time: string
}

export interface AppointmentCancellation {
  cancelledByRole: 'CUSTOMER' | 'BARBER' | 'OWNER' | 'ADMIN'
  reason: string | null
  hoursBefore: number
  refundedCents: number
  feeCents: number
  createdAt: string
}

export interface CancellationQuote {
  hoursBefore: number
  late: boolean
  refundedCents: number
  feeCents: number
}

export type StaffNotificationType = 'NEW_APPOINTMENT' | 'CANCELLATION' | 'RESCHEDULE' | 'NO_SHOW' | 'CLIENT_ARRIVED' | 'DAILY_SUMMARY'

export interface NotificationPreferences {
  notificationTypes: StaffNotificationType[]
  dailySummaryTime: string
  telegramLinked: boolean
}

export interface BusinessHour {
  weekday: number
  opensAt: string
  closesAt: string
  breakStartsAt?: string | null
  breakEndsAt?: string | null
  enabled: boolean
}

export interface Holiday {
  id: string
  date: string
  description: string
}

export interface BarberAbsence {
  id: string
  barberId: string
  startsAt: string
  endsAt: string
  reason: string
  barberName?: string
}

export interface NewBarberAbsence {
  startsAt: string
  endsAt: string
  reason: string
}

export interface BarberSchedule {
  id?: string
  barberId?: string
  weekday: number
  startsAt: string
  endsAt: string
  enabled: boolean
}

export interface NewHoliday {
  date: string
  description: string
}

export interface Barbershop {
  id: string
  slug: string
  name: string
  logoUrl?: string | null
  primaryColor: string
  address?: string | null
  timezone: string
  depositType: 'NONE' | 'PERCENTAGE' | 'FIXED' | 'FULL'
  depositValue: number
  cancellationWindowHours: number
  lateCancellationFeeBps: number
  monthlyFeeCents: number
  commissionBps: number
  remindersEnabled?: boolean
  reminderHoursBefore?: number[]
  businessHours: BusinessHour[]
  subscriptionStatus?: 'INACTIVE' | 'PENDING' | 'TRIALING' | 'ACTIVE' | 'PAST_DUE' | 'CANCELED'
  plan?: SaasPlanId
  trialEndsAt?: string | null
  mercadoPagoConnected?: boolean
  membershipRole: 'OWNER' | 'ADMIN' | 'BARBER' | null
  subscription?: SubscriptionSnapshot
  limits?: { professionals: number | null; units: number }
  shareUrl?: string
  onboardingCompletedAt?: string | null
}

export type SaasPlanId = 'STARTER' | 'PRO' | 'SCALE'

export type SubscriptionState = 'TRIALING' | 'ACTIVE' | 'PAST_DUE' | 'CANCELED' | 'EXPIRED' | 'INACTIVE'

export interface SubscriptionSnapshot {
  state: SubscriptionState
  plan: SaasPlanId
  planName: string
  monthlyFeeCents: number
  trialEndsAt: string | null
  trialDaysLeft: number
  isActive: boolean
  isBlocked: boolean
}

export interface SaasPlan {
  id: SaasPlanId
  name: string
  tagline: string
  monthlyFeeCents: number
  annualFeeCents: number
  recommended: boolean
  limits: { professionals: number; units: number; monthlyReminders: number }
  features: string[]
}

export interface SubscriptionResponse {
  subscription: SubscriptionSnapshot
  plans: SaasPlan[]
  billingEmail: string | null
  mercadoPagoConnected: boolean
  hasMercadoPagoSubscription: boolean
}

export interface TeamMember {
  userId: string
  name: string
  email: string | null
  phone: string | null
  role: 'OWNER' | 'ADMIN' | 'BARBER'
}

export interface TeamInvitation {
  id: string
  email: string
  role: 'ADMIN' | 'BARBER'
  expiresAt: string
  createdAt: string
  state: 'PENDING' | 'ACCEPTED' | 'REVOKED' | 'EXPIRED'
}

export interface TeamResponse {
  members: TeamMember[]
  invitations: TeamInvitation[]
  limits: { professionals: number | null; used: number; remaining: number | null }
}

export interface CreatedInvitation {
  id: string
  email: string
  role: 'ADMIN' | 'BARBER'
  expiresAt: string
  acceptUrl: string
  emailDelivered: boolean
  emailProvider: string
}

export interface InvitationPreview {
  id: string
  email: string
  role: 'OWNER' | 'ADMIN' | 'BARBER'
  expiresAt: string
  state: 'PENDING' | 'ACCEPTED' | 'REVOKED' | 'EXPIRED'
  barbershop: { name: string; slug: string; logoUrl: string | null }
  invitedByName: string
}

export interface OnboardingStep {
  id: 'profile' | 'services' | 'team' | 'payments' | 'plan'
  title: string
  description: string
  done: boolean
  action: string
}

export interface OnboardingResponse {
  completed: boolean
  completedAt: string | null
  steps: OnboardingStep[]
  completedCount: number
  totalSteps: number
  shareUrl: string
  subscription: SubscriptionSnapshot
}

export interface PlatformOverview {
  generatedAt: string
  shops: {
    total: number
    newLast30Days: number
    byStatus: Record<string, number>
    trialing: number
    trialsExpiringIn30Days: number
  }
  revenue: { mrrCents: number; arrCents: number; payingShops: number }
  usage: { appointmentsLast30Days: number; cancellationsLast30Days: number }
}

export interface PlatformShop {
  id: string
  name: string
  slug: string
  plan: SaasPlanId
  subscriptionStatus: string
  subscription: SubscriptionSnapshot
  monthlyFeeCents: number
  billingEmail: string | null
  professionals: number
  appointments: number
  createdAt: string
}

export interface AppointmentCheckout {
  appointment: Appointment
  checkoutUrl: string | null
}

export interface AvailabilitySlot {
  scheduledAt: string
  label: string
  barbers?: Array<Pick<Barber, 'id' | 'name'>>
}

export interface AppointmentAvailability {
  date: string
  timezone: string
  open: boolean
  reason: string | null
  slots: AvailabilitySlot[]
}

export interface CalendarHours {
  opensAt: string
  closesAt: string
  breakStartsAt: string | null
  breakEndsAt: string | null
}

export interface CalendarAppointment extends Appointment {
  time: string
}

export interface AppointmentCalendarDay {
  date: string
  open: boolean
  reason: string | null
  hours: CalendarHours | null
  appointments: CalendarAppointment[]
  absences: BarberAbsence[]
}

export interface AppointmentCalendar {
  from: string
  to: string
  timezone: string
  days: AppointmentCalendarDay[]
}

export interface NewAppointment {
  barberId: string
  serviceId: string
  scheduledAt: string
}

export type NewWalkInAppointment = NewAppointment & (
  | { userId: string; customer?: never }
  | { customer: { name: string; phone?: string }; userId?: never }
)

export type WalkInQueueStatus = 'WAITING' | 'IN_SERVICE' | 'DONE' | 'GAVE_UP'

export interface WalkInQueueEntry {
  id: string
  userId: string | null
  guestName: string | null
  name: string
  serviceIds: string[]
  services: Service[]
  barberId: string | null
  barber: Pick<Barber, 'id' | 'name'> | null
  assignedBarber: Pick<Barber, 'id' | 'name'> | null
  status: WalkInQueueStatus
  arrivedAt: string
  calledAt: string | null
  finishedAt: string | null
  position: number | null
  estimatedMinutes: number | null
  estimatedStartAt: string | null
  createdAt: string
}

export interface NewWalkInQueueEntry {
  userId?: string
  guestName?: string
  serviceIds: string[]
  barberId?: string | null
}

export interface FitNowBarber {
  barber: Pick<Barber, 'id' | 'name'>
  fitsNow: boolean
  nextAvailableAt: string | null
  currentServiceMinutesLeft: number
}

export interface FitNowResponse {
  serviceIds: string[]
  duration: number
  checkedAt: string
  timezone: string
  barbers: FitNowBarber[]
}

export interface CustomerSummary {
  id: string
  name: string
  phone: string | null
  noShowCount: number
}

export interface CustomerProfileFields {
  preferences: string | null
  notes: string | null
  allergies: string | null
}

export interface CustomerProfileResponse {
  profile: (CustomerProfileFields & {
    id: string
    updatedAt: string
    updatedBy: Pick<User, 'id' | 'name'>
  }) | null
  history: {
    completedAppointments: number
    noShows: number
    lastService: Pick<Service, 'id' | 'name'> | null
    lastBarber: Pick<Barber, 'id' | 'name'> | null
    averageTicket: number
  }
}

export interface LastAppointment {
  service: Service
  barber: Pick<Barber, 'id' | 'name' | 'specialty'> & { available: boolean }
  repeatable: boolean
  unavailableReason: string | null
}

export interface NewService {
  name: string
  duration: number
  price: number
}

export interface Product {
  id: string
  name: string
  price: number
  stockQuantity: number
  active: boolean
}

export interface NewProduct {
  name: string
  price: number
  stockQuantity: number
}

export interface UpdateProduct {
  name?: string
  price?: number
  active?: boolean
}

export interface NewProductSale {
  quantity: number
  appointmentId?: string
}

export interface ProductSale {
  id: string
  product: Pick<Product, 'id' | 'name'>
  quantity: number
  unitPrice: number
  total: number
  soldBy: Pick<User, 'id' | 'name'>
  appointmentId: string | null
  createdAt: string
}

export interface ReportRankedItem {
  id: string
  name: string
  quantity: number
  revenueCents: number
}

export interface BarberReport {
  barber: Pick<User, 'id' | 'name'>
  completedAppointments: number
  serviceRevenueCents: number
  productsSold: number
  productRevenueCents: number
  platformCommissionCents: number
  netRevenueCents: number
}

export interface RevenueReport {
  period: { from: string; to: string; timezone: string }
  cashBasis: 'DONE_ONLY'
  notice: string
  byBarber: BarberReport[]
  noShows: number
  cancellations: number
  averageTicketCents: number
  topServices: ReportRankedItem[]
  topProducts: ReportRankedItem[]
  totals: Omit<BarberReport, 'barber'> & { grossRevenueCents: number }
}

export interface CancellationReport {
  period: { from: string; to: string; timezone: string }
  total: number
  byCancelledBy: Record<'CUSTOMER' | 'BARBER' | 'OWNER' | 'ADMIN', number>
  byTiming: { late: number; advance: number }
  lostRevenueCents: number
  retainedFeeCents: number
  topCustomers: Array<{ id: string; name: string; cancellations: number }>
  byWeekday: Array<{ weekday: number; label: string; cancellations: number }>
  byHour: Array<{ hour: number; label: string; cancellations: number }>
  waitlistReused: number
}

export interface LoyaltyProgram {
  id: string
  enabled: boolean
  requiredVisits: number
  rewardDescription: string
}

export interface LoyaltyCard {
  program: LoyaltyProgram | null
  availableStamps: number
  availableRewards: number
  remainingToReward: number
  stamps: Array<{ id: string; appointmentId: string; createdAt: string; redeemedAt: string | null }>
}

export interface LoyaltyProgramInput {
  enabled: boolean
  requiredVisits: number
  rewardDescription: string
}

export interface ReviewSummary {
  average: number
  count: number
  distribution: Record<1 | 2 | 3 | 4 | 5, number>
}

export interface MyReview {
  appointmentId: string
  rating: number
  comment: string | null
}

export interface StaffReview {
  id: string
  rating: number
  comment: string | null
  createdAt: string
  customerName: string
  barberName: string
  serviceName: string
}

export interface ReviewsOverview {
  summary: ReviewSummary
  reviews: StaffReview[]
}

/** Página pública da barbearia (sem login). */
export interface ShopProfile {
  barbershop: Pick<Barbershop, 'slug' | 'name' | 'logoUrl' | 'primaryColor' | 'address' | 'timezone' | 'businessHours'>
  services: Array<{ id: string; name: string; duration: number; price: number }>
  team: Array<{ id: string; name: string; specialty: string }>
  packages: Array<{ id: string; name: string; sessions: number; price: number; validityDays: number }>
  rating: ReviewSummary
  reviews: Array<{ id: string; rating: number; comment: string | null; createdAt: string; customerName: string }>
}

export interface ServicePackage {
  id: string
  name: string
  serviceId: string | null
  serviceName: string | null
  sessions: number
  price: number
  validityDays: number
  active: boolean
}

export type CustomerPackageStatus = 'ACTIVE' | 'EXHAUSTED' | 'EXPIRED'

export interface CustomerPackage {
  id: string
  name: string
  serviceId: string | null
  serviceName: string | null
  sessionsTotal: number
  sessionsUsed: number
  remaining: number
  price: number
  purchasedAt: string
  expiresAt: string
  status: CustomerPackageStatus
}

export interface NewServicePackage {
  name: string
  serviceId: string | null
  sessions: number
  price: number
  validityDays: number
}
