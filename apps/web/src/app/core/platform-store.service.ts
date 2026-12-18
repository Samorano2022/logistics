import { Injectable, inject, signal } from '@angular/core';
import {
  ServiceLevel,
  Shipment,
  ShipmentsService,
  TrackingLocation,
} from '../services/shipments.service';

export interface SavedAddress {
  id: string;
  label: string;
  address: string;
  countryCode: string;
  contactName: string;
  contactPhone: string;
  isDefault: boolean;
}

export interface DriverRecord {
  id: string;
  fullName: string;
  phone: string;
  licenseNumber: string;
  verificationStatus: 'VERIFIED' | 'PENDING' | 'SUSPENDED';
  availabilityStatus: 'AVAILABLE' | 'ON_DELIVERY' | 'OFFLINE';
  assignedVehicleId: string | null;
  activeLocation: TrackingLocation;
  completedDeliveries: number;
}

export interface VehicleRecord {
  id: string;
  registrationNumber: string;
  vehicleType: 'MOTORCYCLE' | 'VAN' | 'TRUCK';
  capacityKg: number;
  status: 'ACTIVE' | 'MAINTENANCE' | 'INACTIVE';
  assignedDriverName?: string;
}

export interface CustomerRecord {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  accountType: 'INDIVIDUAL' | 'BUSINESS';
  totalOrders: number;
  status: 'ACTIVE' | 'SUSPENDED';
}

export interface PaymentRecord {
  id: string;
  trackingNumber: string;
  customerName: string;
  provider: 'PAYSTACK' | 'FLUTTERWAVE';
  providerReference: string;
  amount: number;
  currency: string;
  status: 'SUCCESS' | 'PENDING' | 'REFUNDED';
  paidAt: string;
}

export interface PricingRule {
  id: string;
  name: string;
  serviceLevel: ServiceLevel;
  baseFee: number;
  ratePerKm: number;
  weightSurchargePerKg: number;
  priorityFee: number;
  minimumFee: number;
  currency: string;
  active: boolean;
}

export interface DriverAssignment {
  id: string;
  trackingNumber: string;
  customerName: string;
  recipientName: string;
  recipientPhone: string;
  pickupAddress: string;
  deliveryAddress: string;
  packageDescription: string;
  weightKg: number;
  status: 'PENDING' | 'ACCEPTED' | 'PICKED_UP' | 'IN_TRANSIT' | 'DELIVERED' | 'REJECTED';
  assignedAt: string;
  payoutAmount: number;
}

export interface ProofOfDelivery {
  trackingNumber: string;
  recipientName: string;
  otpVerified: boolean;
  signatureProvided: boolean;
  photoAttached: boolean;
  deliveryNotes: string;
  deliveredAt: string;
}

@Injectable({ providedIn: 'root' })
export class PlatformStoreService {
  private readonly shipmentsApi = inject(ShipmentsService);

  readonly orders = signal<Shipment[]>([
    {
      id: '00000000-0000-4000-8000-000000000124',
      trackingNumber: 'SML-2026-000124',
      senderName: 'Sammy Hub Lagos',
      senderPhone: '+2348000000100',
      senderEmail: 'dispatch@sammylogistics.example',
      pickupAddress: '14 Admiralty Way, Lekki Phase 1, Lagos',
      pickupCountryCode: 'NG',
      recipientName: 'Adaeze Okafor',
      recipientPhone: '+2348000000200',
      deliveryAddress: '28 Ring Road, Ibadan',
      deliveryCountryCode: 'NG',
      packageDescription: 'Electronics & Accessories',
      weightKg: 3.5,
      serviceLevel: 'EXPRESS',
      status: 'IN_TRANSIT',
      currency: 'NGN',
      quotedAmount: 5450,
      estimatedDeliveryAt: new Date(Date.now() + 4 * 3600 * 1000).toISOString(),
      createdAt: new Date(Date.now() - 3 * 3600 * 1000).toISOString(),
      lastLocation: { lat: 7.3775, lng: 3.947, recordedAt: new Date().toISOString() },
      statusHistory: [
        {
          status: 'BOOKED',
          description: 'Shipment booking confirmed and label generated.',
          occurredAt: new Date(Date.now() - 3 * 3600 * 1000).toISOString(),
        },
        {
          status: 'PICKED_UP',
          description: 'Package collected from sender at Lekki Phase 1.',
          occurredAt: new Date(Date.now() - 2 * 3600 * 1000).toISOString(),
        },
        {
          status: 'IN_TRANSIT',
          description: 'Driver is en route toward Ibadan delivery hub.',
          occurredAt: new Date(Date.now() - 45 * 60 * 1000).toISOString(),
        },
      ],
    },
    {
      id: '00000000-0000-4000-8000-000000000125',
      trackingNumber: 'SML-2026-000125',
      senderName: 'Adaeze Okafor',
      senderPhone: '+2348000000200',
      pickupAddress: '28 Ring Road, Ibadan',
      pickupCountryCode: 'NG',
      recipientName: 'Chidi Nwosu',
      recipientPhone: '+2348000000411',
      deliveryAddress: '12 Aminu Kano Crescent, Wuse II, Abuja',
      deliveryCountryCode: 'NG',
      packageDescription: 'Contract Documents & Samples',
      weightKg: 1.2,
      serviceLevel: 'SAME_DAY',
      status: 'BOOKED',
      currency: 'NGN',
      quotedAmount: 4200,
      estimatedDeliveryAt: new Date(Date.now() + 6 * 3600 * 1000).toISOString(),
      createdAt: new Date(Date.now() - 35 * 60 * 1000).toISOString(),
      statusHistory: [
        {
          status: 'BOOKED',
          description: 'Paid via Paystack and awaiting driver assignment.',
          occurredAt: new Date(Date.now() - 35 * 60 * 1000).toISOString(),
        },
      ],
    },
    {
      id: '00000000-0000-4000-8000-000000000126',
      trackingNumber: 'SML-2026-000126',
      senderName: 'Lagos Fashion House',
      senderPhone: '+2348000000512',
      pickupAddress: '45 Allen Avenue, Ikeja, Lagos',
      pickupCountryCode: 'NG',
      recipientName: 'Kemi Balogun',
      recipientPhone: '+2348000000622',
      deliveryAddress: '10 Bode Thomas, Surulere, Lagos',
      deliveryCountryCode: 'NG',
      packageDescription: 'Apparel Gift Box',
      weightKg: 2.0,
      serviceLevel: 'STANDARD',
      status: 'DELIVERED',
      currency: 'NGN',
      quotedAmount: 2800,
      estimatedDeliveryAt: new Date(Date.now() - 24 * 3600 * 1000).toISOString(),
      createdAt: new Date(Date.now() - 30 * 3600 * 1000).toISOString(),
      statusHistory: [
        {
          status: 'DELIVERED',
          description: 'Signed by Kemi Balogun (OTP verified).',
          occurredAt: new Date(Date.now() - 24 * 3600 * 1000).toISOString(),
        },
      ],
    },
  ]);

  readonly addresses = signal<SavedAddress[]>([
    {
      id: 'addr-1',
      label: 'Home (Ibadan)',
      address: '28 Ring Road, Ibadan, Oyo',
      countryCode: 'NG',
      contactName: 'Adaeze Okafor',
      contactPhone: '+2348000000200',
      isDefault: true,
    },
    {
      id: 'addr-2',
      label: 'Victoria Island Office',
      address: '7 Adeola Odeku Street, Victoria Island, Lagos',
      countryCode: 'NG',
      contactName: 'Adaeze Okafor',
      contactPhone: '+2348000000200',
      isDefault: false,
    },
  ]);

  readonly drivers = signal<DriverRecord[]>([
    {
      id: 'drv-1',
      fullName: 'Tunde Bakare',
      phone: '+2348000000300',
      licenseNumber: 'LAG-DRV-88412',
      verificationStatus: 'VERIFIED',
      availabilityStatus: 'ON_DELIVERY',
      assignedVehicleId: 'veh-1',
      activeLocation: { lat: 7.3775, lng: 3.947, recordedAt: new Date().toISOString() },
      completedDeliveries: 142,
    },
    {
      id: 'drv-2',
      fullName: 'Ibrahim Musa',
      phone: '+2348000000301',
      licenseNumber: 'ABJ-DRV-44910',
      verificationStatus: 'VERIFIED',
      availabilityStatus: 'AVAILABLE',
      assignedVehicleId: 'veh-2',
      activeLocation: { lat: 6.5244, lng: 3.3792, recordedAt: new Date().toISOString() },
      completedDeliveries: 98,
    },
    {
      id: 'drv-3',
      fullName: 'Emeka Eze',
      phone: '+2348000000302',
      licenseNumber: 'LAG-DRV-55109',
      verificationStatus: 'PENDING',
      availabilityStatus: 'OFFLINE',
      assignedVehicleId: null,
      activeLocation: { lat: 6.4541, lng: 3.3947, recordedAt: new Date().toISOString() },
      completedDeliveries: 12,
    },
  ]);

  readonly vehicles = signal<VehicleRecord[]>([
    {
      id: 'veh-1',
      registrationNumber: 'KJA-482XL',
      vehicleType: 'VAN',
      capacityKg: 800,
      status: 'ACTIVE',
      assignedDriverName: 'Tunde Bakare',
    },
    {
      id: 'veh-2',
      registrationNumber: 'LSD-119QP',
      vehicleType: 'MOTORCYCLE',
      capacityKg: 45,
      status: 'ACTIVE',
      assignedDriverName: 'Ibrahim Musa',
    },
    {
      id: 'veh-3',
      registrationNumber: 'ABC-904TR',
      vehicleType: 'TRUCK',
      capacityKg: 3500,
      status: 'MAINTENANCE',
    },
  ]);

  readonly customers = signal<CustomerRecord[]>([
    {
      id: 'cust-1',
      fullName: 'Adaeze Okafor',
      email: 'adaeze@sammylogistics.example',
      phone: '+2348000000200',
      accountType: 'INDIVIDUAL',
      totalOrders: 14,
      status: 'ACTIVE',
    },
    {
      id: 'cust-2',
      fullName: 'Lagos Fashion House',
      email: 'fulfillment@lagosfashion.example',
      phone: '+2348000000512',
      accountType: 'BUSINESS',
      totalOrders: 89,
      status: 'ACTIVE',
    },
  ]);

  readonly payments = signal<PaymentRecord[]>([
    {
      id: 'pay-1',
      trackingNumber: 'SML-2026-000124',
      customerName: 'Sammy Hub Lagos',
      provider: 'PAYSTACK',
      providerReference: 'PSK_99812401A',
      amount: 5450,
      currency: 'NGN',
      status: 'SUCCESS',
      paidAt: new Date(Date.now() - 3 * 3600 * 1000).toISOString(),
    },
    {
      id: 'pay-2',
      trackingNumber: 'SML-2026-000125',
      customerName: 'Adaeze Okafor',
      provider: 'FLUTTERWAVE',
      providerReference: 'FLW_77412509B',
      amount: 4200,
      currency: 'NGN',
      status: 'SUCCESS',
      paidAt: new Date(Date.now() - 35 * 60 * 1000).toISOString(),
    },
  ]);

  readonly pricingRules = signal<PricingRule[]>([
    {
      id: 'pr-1',
      name: 'Standard Regional',
      serviceLevel: 'STANDARD',
      baseFee: 1000,
      ratePerKm: 150,
      weightSurchargePerKg: 250,
      priorityFee: 0,
      minimumFee: 1500,
      currency: 'NGN',
      active: true,
    },
    {
      id: 'pr-2',
      name: 'Express Priority',
      serviceLevel: 'EXPRESS',
      baseFee: 1500,
      ratePerKm: 200,
      weightSurchargePerKg: 350,
      priorityFee: 500,
      minimumFee: 2500,
      currency: 'NGN',
      active: true,
    },
    {
      id: 'pr-3',
      name: 'Same-Day Metro',
      serviceLevel: 'SAME_DAY',
      baseFee: 2200,
      ratePerKm: 250,
      weightSurchargePerKg: 450,
      priorityFee: 1000,
      minimumFee: 3500,
      currency: 'NGN',
      active: true,
    },
  ]);

  readonly driverAssignments = signal<DriverAssignment[]>([
    {
      id: 'asg-1',
      trackingNumber: 'SML-2026-000124',
      customerName: 'Sammy Hub Lagos',
      recipientName: 'Adaeze Okafor',
      recipientPhone: '+2348000000200',
      pickupAddress: '14 Admiralty Way, Lekki Phase 1, Lagos',
      deliveryAddress: '28 Ring Road, Ibadan',
      packageDescription: 'Electronics & Accessories',
      weightKg: 3.5,
      status: 'IN_TRANSIT',
      assignedAt: new Date(Date.now() - 2.5 * 3600 * 1000).toISOString(),
      payoutAmount: 2200,
    },
    {
      id: 'asg-2',
      trackingNumber: 'SML-2026-000125',
      customerName: 'Adaeze Okafor',
      recipientName: 'Chidi Nwosu',
      recipientPhone: '+2348000000411',
      pickupAddress: '28 Ring Road, Ibadan',
      deliveryAddress: '12 Aminu Kano Crescent, Wuse II, Abuja',
      packageDescription: 'Contract Documents & Samples',
      weightKg: 1.2,
      status: 'PENDING',
      assignedAt: new Date(Date.now() - 20 * 60 * 1000).toISOString(),
      payoutAmount: 1850,
    },
  ]);

  readonly proofs = signal<ProofOfDelivery[]>([]);

  readonly settings = signal({
    companyName: 'Sammy Logistics',
    supportEmail: 'shipping@sammylogistics.example',
    serviceAreas: 'Lagos, Ibadan, Abuja, Port Harcourt',
    gpsIntervalSeconds: 8,
    staleLocationMinutes: 5,
    paystackEnabled: true,
    flutterwaveEnabled: true,
  });

  syncFromApi() {
    this.shipmentsApi.listShipments().subscribe({
      next: apiOrders => {
        if (!apiOrders.length) return;
        const map = new Map<string, Shipment>();
        for (const item of this.orders()) map.set(item.trackingNumber, item);
        for (const item of apiOrders) map.set(item.trackingNumber, item);
        this.orders.set(
          Array.from(map.values()).sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
        );
      },
      error: () => {
        // Offline / API stopped: keep local seed state gracefully
      },
    });
  }

  addOrder(shipment: Shipment) {
    this.orders.update(list => [shipment, ...list.filter(o => o.trackingNumber !== shipment.trackingNumber)]);
  }

  addAddress(addr: Omit<SavedAddress, 'id'>) {
    const id = `addr-${Date.now()}`;
    this.addresses.update(list => {
      const normalized = addr.isDefault ? list.map(a => ({ ...a, isDefault: false })) : list;
      return [{ ...addr, id }, ...normalized];
    });
  }

  removeAddress(id: string) {
    this.addresses.update(list => list.filter(a => a.id !== id));
  }

  recordPayment(payment: Omit<PaymentRecord, 'id' | 'paidAt'>) {
    this.payments.update(list => [
      { ...payment, id: `pay-${Date.now()}`, paidAt: new Date().toISOString() },
      ...list,
    ]);
  }

  refundPayment(id: string) {
    this.payments.update(list =>
      list.map(p => (p.id === id ? { ...p, status: 'REFUNDED' } : p)),
    );
  }

  updateOrderStatus(trackingNumber: string, status: string, note?: string) {
    const now = new Date().toISOString();
    this.orders.update(list =>
      list.map(o =>
        o.trackingNumber === trackingNumber
          ? {
              ...o,
              status,
              statusHistory: [
                ...(o.statusHistory ?? []),
                {
                  status,
                  description: note || `Status updated to ${status.replace(/_/g, ' ')}.`,
                  occurredAt: now,
                },
              ],
            }
          : o,
      ),
    );
  }

  assignDriverToOrder(trackingNumber: string, driverId: string) {
    const driver = this.drivers().find(d => d.id === driverId);
    const order = this.orders().find(o => o.trackingNumber === trackingNumber);
    if (!driver || !order) return;
    this.updateOrderStatus(trackingNumber, 'ASSIGNED', `Assigned to driver ${driver.fullName}.`);
    this.driverAssignments.update(list => {
      const exists = list.some(a => a.trackingNumber === trackingNumber);
      if (exists) return list;
      return [
        {
          id: `asg-${Date.now()}`,
          trackingNumber,
          customerName: order.senderName,
          recipientName: order.recipientName,
          recipientPhone: order.recipientPhone,
          pickupAddress: order.pickupAddress,
          deliveryAddress: order.deliveryAddress,
          packageDescription: order.packageDescription,
          weightKg: order.weightKg,
          status: 'PENDING',
          assignedAt: new Date().toISOString(),
          payoutAmount: Math.round(order.quotedAmount * 0.4),
        },
        ...list,
      ];
    });
  }

  updateAssignmentStatus(id: string, status: DriverAssignment['status']) {
    const target = this.driverAssignments().find(a => a.id === id);
    this.driverAssignments.update(list =>
      list.map(a => (a.id === id ? { ...a, status } : a)),
    );
    if (target && status !== 'REJECTED') {
      this.updateOrderStatus(target.trackingNumber, status);
    }
  }

  submitProofOfDelivery(proof: Omit<ProofOfDelivery, 'deliveredAt'>) {
    const deliveredAt = new Date().toISOString();
    this.proofs.update(list => [{ ...proof, deliveredAt }, ...list]);
    this.driverAssignments.update(list =>
      list.map(a =>
        a.trackingNumber === proof.trackingNumber ? { ...a, status: 'DELIVERED' } : a,
      ),
    );
    this.updateOrderStatus(
      proof.trackingNumber,
      'DELIVERED',
      `Delivered to ${proof.recipientName}${proof.otpVerified ? ' (OTP verified)' : ''}.`,
    );
  }

  updateDriverLocation(driverId: string, lat: number, lng: number) {
    const recordedAt = new Date().toISOString();
    this.drivers.update(list =>
      list.map(d =>
        d.id === driverId ? { ...d, activeLocation: { lat, lng, recordedAt } } : d,
      ),
    );
  }

  toggleDriverVerification(id: string) {
    this.drivers.update(list =>
      list.map(d =>
        d.id === id
          ? {
              ...d,
              verificationStatus: d.verificationStatus === 'VERIFIED' ? 'PENDING' : 'VERIFIED',
            }
          : d,
      ),
    );
  }

  addVehicle(vehicle: Omit<VehicleRecord, 'id'>) {
    this.vehicles.update(list => [{ ...vehicle, id: `veh-${Date.now()}` }, ...list]);
  }

  updatePricingRule(id: string, patch: Partial<PricingRule>) {
    this.pricingRules.update(list => list.map(r => (r.id === id ? { ...r, ...patch } : r)));
  }

  updateSettings(patch: Partial<ReturnType<typeof this.settings>>) {
    this.settings.update(cur => ({ ...cur, ...patch }));
  }
}
