import { Product, InventoryItem, GradeLevel, ProductCategory } from '../types';
import {
  ATL_QUOTATION_PACKAGES,
  ALL_ATL_LINE_ITEMS,
  ATLLineItem,
  ATLQuotationPackage
} from './atlQuotationPackagesData';

const roundPaise = (val: number): number => Number(val.toFixed(2));

const PACKAGE_IMAGE_MAP: Record<string, { primary: string; gallery: string[]; sku: string; warehouse: string; grade: GradeLevel; rating: number; reviews: number; stock: number }> = {
  'pkg-e': {
    primary: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=1200&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=1200&q=80',
      '/products/creality_k1c_3d_printer.png',
      '/products/arduino_uno_r4_minima.png'
    ],
    sku: 'BALKI-ATL-PKG-E-169',
    warehouse: 'Hyderabad Central Logistics Hub',
    grade: 'All Grades',
    rating: 5.0,
    reviews: 210,
    stock: 18
  },
  'pkg-a': {
    primary: 'https://images.unsplash.com/photo-1517077304055-6e89abbf09b0?auto=format&fit=crop&w=1200&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1517077304055-6e89abbf09b0?auto=format&fit=crop&w=1200&q=80',
      '/products/arduino_uno_r4_minima.png',
      '/products/wanptek_dc_power_supply.png'
    ],
    sku: 'BALKI-ATL-PKG-A-111',
    warehouse: 'Hyderabad Central Logistics Hub',
    grade: 'All Grades',
    rating: 4.95,
    reviews: 178,
    stock: 25
  },
  'pkg-b': {
    primary: 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?auto=format&fit=crop&w=1200&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?auto=format&fit=crop&w=1200&q=80',
      '/products/ev_educational_prototyping_kit.png',
      '/products/robotic_arm_mobile_control.jpg'
    ],
    sku: 'BALKI-ATL-PKG-B-29',
    warehouse: 'Bengaluru Depot',
    grade: 'All Grades',
    rating: 4.9,
    reviews: 142,
    stock: 30
  },
  'pkg-c': {
    primary: 'https://images.unsplash.com/photo-1593508512255-86ab42a8e620?auto=format&fit=crop&w=1200&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1593508512255-86ab42a8e620?auto=format&fit=crop&w=1200&q=80',
      '/products/meta_quest_3s_vr.png'
    ],
    sku: 'BALKI-ATL-PKG-C-07',
    warehouse: 'Hyderabad Central Logistics Hub',
    grade: 'Class 9-10',
    rating: 4.98,
    reviews: 95,
    stock: 20
  },
  'pkg-d': {
    primary: 'https://images.unsplash.com/photo-1581092334651-ddf26d9a09d0?auto=format&fit=crop&w=1200&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1581092334651-ddf26d9a09d0?auto=format&fit=crop&w=1200&q=80',
      '/products/creality_k1c_3d_printer.png'
    ],
    sku: 'BALKI-ATL-PKG-D-22',
    warehouse: 'Hyderabad Central Logistics Hub',
    grade: 'All Grades',
    rating: 4.92,
    reviews: 118,
    stock: 22
  }
};

function buildPackageProduct(pkg: ATLQuotationPackage): Product {
  const pkgLetter = pkg.id.replace('pkg-', '').toUpperCase() as 'A' | 'B' | 'C' | 'D' | 'E';
  const meta = PACKAGE_IMAGE_MAP[pkg.id] || PACKAGE_IMAGE_MAP['pkg-e'];
  return {
    id: `pkg-prod-${pkgLetter.toLowerCase()}`,
    name: `${pkg.code} – ${pkg.title} (${pkg.lineItemsCount} Items)`,
    category: 'atl-packages',
    gradeLevel: meta.grade,
    price: pkg.grandTotal,
    originalPrice: pkg.grandTotal,
    itemKind: 'package',
    basePriceExclGst: pkg.subTotal,
    gstRate: pkg.gstRate,
    gstAmount: pkg.gstAmount,
    packageCode: pkgLetter,
    quotationNo: pkg.quotationNo,
    packageLineItemsCount: pkg.lineItemsCount,
    rating: meta.rating,
    reviewsCount: meta.reviews,
    stock: meta.stock,
    minStockAlert: 2,
    sku: meta.sku,
    warehouseLocation: meta.warehouse,
    image: meta.primary,
    gallery: meta.gallery,
    shortDesc: `${pkg.scope} Complete ${pkg.lineItemsCount}-item official ATL package (${pkg.quotationNo}).`,
    description: `${pkg.code} (${pkg.title}) comprises all ${pkg.lineItemsCount} line items specified under ${pkg.reference}. Complete package pricing: Sub-total (Excl. GST) ₹${pkg.subTotal.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} + 18% GST ₹${pkg.gstAmount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} (Round-off ${pkg.roundOff >= 0 ? '+' : ''}${pkg.roundOff.toFixed(2)}) = Grand Total ₹${pkg.grandTotal.toLocaleString('en-IN')}. Includes 12-month warranty and institutional B2B GST invoice.`,
    features: [
      `Official Quotation Ref: ${pkg.quotationNo} (${pkg.lineItemsCount} included line items)`,
      `Package Total: ₹${pkg.subTotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })} Excl. GST + ₹${pkg.gstAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })} (18% GST) = ₹${pkg.grandTotal.toLocaleString('en-IN')} Incl. GST`,
      ...pkg.highlights
    ],
    whatsInBox: pkg.lineItems.map(
      (it) => `S.No ${it.sNo}: ${it.qty}x ${it.offeredMakeModel} (${it.atlItemName} · ${it.type})`
    ),
    nepAligned: true,
    atlCertified: true,
    warrantyMonths: 12
  };
}

// Ordered packages: Complete Package E first, followed by A, B, C, D
const ORDERED_PACKAGE_IDS = ['pkg-e', 'pkg-a', 'pkg-b', 'pkg-c', 'pkg-d'];
export const ATL_PACKAGES: Product[] = ORDERED_PACKAGE_IDS
  .map((id) => ATL_QUOTATION_PACKAGES.find((p) => p.id === id))
  .filter((p): p is ATLQuotationPackage => Boolean(p))
  .map(buildPackageProduct);

// Duplicate & Confirmation Rules from Official 169-Item Quotation Audit:
// - sNo 78 duplicates sNo 69 ('Sound Detection Sensor Module for Arduino Robots', ₹60.00 excl. GST) -> merged into mat-prod-69
// - sNo 128 duplicates sNo 127 ('JK42HS48-1684-01 NEMA17 Stepper Motor + A4988 driver', ₹985.00 excl. GST) -> merged into mat-prod-127
// - sNo 166 ('Mini Hacksaw blades') is listed at ₹0.00 ("Included with Mini Hacksaw Frame") -> flagged priceRequiresConfirmation
// - sNo 125 ('Water Solenoid Valve') carries description & rate of YF-S201 Water Flow Sensor (sNo 77) -> flagged priceRequiresConfirmation
const SKIPPED_DUPLICATE_SNOS = new Set<number>([78, 128]);

interface CuratedProductOverride {
  name?: string;
  sku?: string;
  gradeLevel?: GradeLevel;
  warehouseLocation?: string;
  image?: string;
  gallery?: string[];
  shortDesc?: string;
  description?: string;
  features?: string[];
  whatsInBox?: string[];
  stock?: number;
  minStockAlert?: number;
  rating?: number;
  reviewsCount?: number;
  mergedQuotationSNos?: number[];
  priceRequiresConfirmation?: boolean;
  priceConfirmationReason?: string;
}

const CURATED_LINE_ITEM_OVERRIDES: Record<number, CuratedProductOverride> = {
  1: {
    name: 'Arduino UNO R4 Minima Board (ATL Item 1)',
    sku: 'BALKI-ATL-A01-UNOR4',
    gradeLevel: 'Class 6-8',
    image: '/products/arduino_uno_r4_minima.png',
    shortDesc: 'Next-gen 32-bit Renesas RA4M1 ARM Cortex-M4 microcontroller board running at 48MHz with 256KB Flash.',
    description: 'The official Arduino UNO R4 Minima features a 32-bit Renesas RA4M1 processor with 12-bit DAC, CAN bus support, and 32KB SRAM. Compatible with classic Arduino shields while executing operations up to 3x faster.',
    features: ['Renesas RA4M1 32-bit ARM Cortex-M4 @ 48MHz', '5V operating voltage with up to 24V input tolerance', 'Built-in 12-bit DAC, CAN bus, and operational amplifier', 'USB-C high-speed programming interface'],
    whatsInBox: ['1x Arduino UNO R4 Minima Board', '1x Quickstart Pinout Reference'],
    stock: 120,
    minStockAlert: 20,
    rating: 4.95,
    reviewsCount: 88
  },
  2: {
    name: 'ATmega328P 5V Nano V3.0 Development Board Type-C (ATL Item 2)',
    sku: 'BALKI-ATL-A02-NANOV3',
    gradeLevel: 'Class 6-8',
    image: 'https://images.unsplash.com/photo-1555664424-778a1e5e1b48?auto=format&fit=crop&w=800&q=80',
    shortDesc: 'Compact breadboard-friendly ATmega328P microcontroller with CH340 USB-C interface for embedded robotics.',
    description: 'Designed for compact wearable and rover installations. Operates at 16MHz clock with 32KB flash memory, 14 digital I/O pins, and 8 analog inputs on a breadboard-friendly footprint.',
    features: ['ATmega328P 16MHz processor with CH340 USB controller', 'Modern USB Type-C interface', '8 Analog input pins (A0-A7)', 'Breadboard pluggable form factor'],
    whatsInBox: ['1x ATmega328P Nano V3.0 Board (Pre-soldered headers)'],
    stock: 95,
    minStockAlert: 15,
    rating: 4.9,
    reviewsCount: 64
  },
  3: {
    name: 'ESP32-WROOM-32 38-Pin WiFi + Bluetooth Dual-Core Board (ATL Item 3)',
    sku: 'BALKI-ATL-A03-ESP32',
    gradeLevel: 'Class 9-10',
    warehouseLocation: 'Bengaluru Depot',
    image: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=800&q=80',
    shortDesc: 'High-performance dual-core Xtensa 32-bit LX6 microcontroller with 2.4GHz Wi-Fi and Bluetooth BLE.',
    description: 'The premier platform for IoT and smart city automation in school ATL labs. Features dual cores running up to 240MHz, capacitive touch sensors, Hall sensor, and deep-sleep low power consumption.',
    features: ['Dual-core Xtensa LX6 microprocessor up to 240MHz', 'Integrated 802.11 b/g/n Wi-Fi and Bluetooth v4.2 BLE', '520KB SRAM + 4MB external SPI flash', 'Rich peripherals: capacitive touch, ADC, DAC, UART, SPI, I2C, PWM'],
    whatsInBox: ['1x ESP32-WROOM-32 38-Pin Development Board'],
    stock: 140,
    minStockAlert: 20,
    rating: 4.94,
    reviewsCount: 112
  },
  65: {
    name: 'HC-SR04 Ultrasonic Range Finder Sensor Module (ATL Item 65)',
    sku: 'BALKI-ATL-A65-HCSR04',
    gradeLevel: 'Class 6-8',
    image: 'https://images.unsplash.com/photo-1618042164219-62c820f10723?auto=format&fit=crop&w=800&q=80',
    shortDesc: 'Non-contact ultrasonic echolocation distance sensor measuring from 2cm to 400cm with 3mm precision.',
    description: 'Standard distance measurement sensor for robotics obstacle avoidance and liquid level monitoring. Operates at 5V, emitting a 40kHz ultrasonic burst and measuring echo bounce latency.',
    features: ['Measuring range: 2cm to 400cm', 'Accuracy: 3mm resolution', 'Operating voltage: 5V DC at 15mA', 'Trigger and Echo digital GPIO interface'],
    whatsInBox: ['1x HC-SR04 Ultrasonic Sensor Module'],
    stock: 350,
    minStockAlert: 50,
    rating: 4.88,
    reviewsCount: 220
  },
  69: {
    name: 'Sound Detection Sensor Module / Big Sound Microphone (ATL Items 69 & 78)',
    sku: 'BALKI-ATL-A69-SOUND',
    gradeLevel: 'Class 6-8',
    mergedQuotationSNos: [69, 78],
    shortDesc: 'Acoustic sound detection sensor module for Arduino clap-switches, noise monitors, and smart robotics.',
    description: 'High-sensitivity condenser microphone module with LM393 comparator and digital threshold potentiometer. Represents both Quotation Item 69 (Big Sound microphone module) and Item 78 (Sound Sensor), which share identical hardware and ₹60.00 unit rate.',
    features: ['Onboard sensitivity adjustment potentiometer', 'Digital threshold output compatible with Arduino & ESP32', 'Quotation S.No 69 & S.No 78 consolidated unit listing'],
    stock: 120,
    minStockAlert: 15,
    rating: 4.85,
    reviewsCount: 34
  },
  83: {
    name: 'OM LABS Agri-Tech Arduino STEM Kit (ATL Item 83)',
    sku: 'BALKI-ATL-A83-AGRITECH',
    gradeLevel: 'Class 6-8',
    warehouseLocation: 'Bengaluru Depot',
    image: '/products/smart_irrigation_flatlay.webp',
    gallery: [
      '/products/smart_irrigation_flatlay.webp',
      '/products/smart_irrigation_live.jpg',
      '/products/smart_irrigation_schematic.webp'
    ],
    shortDesc: 'Smart agriculture Arduino STEM kit with soil moisture, rain drop, humidity, temperature, light, flame & gas sensors.',
    description: 'Official Quotation Item 83 (Agri-Tech Kit). Brings precision smart agriculture and environmental sensing into school ATL labs with soil moisture, rain drop, humidity, temperature, light, flame, and gas detection experiments.',
    features: ['Soil Moisture & Rain Drop detection modules', 'Ambient Temperature, Humidity & Light sensing', 'Flame & Gas environmental alarm modules', 'Official OM LABS Agri-Tech Arduino STEM Kit curriculum'],
    whatsInBox: ['1x OM LABS Agri-Tech Arduino STEM Kit Assembly', 'Soil Moisture, Rain Drop, DHT, Light, Flame & Gas Sensor Modules', 'Connecting Leads & Experiment Manual'],
    stock: 50,
    minStockAlert: 6,
    rating: 4.96,
    reviewsCount: 68
  },
  84: {
    name: 'OM LABS Water/Sanitation Arduino STEM Kit (ATL Item 84)',
    sku: 'BALKI-ATL-A84-SANITATION',
    gradeLevel: 'Class 6-8',
    image: '/products/smart_dustbin_flatlay.jpg',
    shortDesc: 'Water quality & sanitation Arduino STEM kit with pH, turbidity, TDS, water temperature, pump & flow modules.',
    description: 'Official Quotation Item 84 (Water/Sanitation Kit). Equips students to monitor drinking water quality and automated sanitation workflows using pH, turbidity, TDS, water temperature, pump, and flow rate sensors.',
    features: ['pH, Turbidity, and TDS water quality testing probes', 'Digital water temperature probe & flow measurement', 'Submersible pump automation integration', 'Official OM LABS Water/Sanitation Arduino STEM Kit'],
    whatsInBox: ['1x OM LABS Water/Sanitation Arduino STEM Kit', 'pH, Turbidity, TDS, Temp, Pump & Flow Modules', 'Instruction & Wiring Guide'],
    stock: 35,
    minStockAlert: 5,
    rating: 4.92,
    reviewsCount: 46
  },
  85: {
    name: 'Solar Energy Experiment Kit (ATL Item 85)',
    sku: 'BALKI-ATL-A85-SOLARKIT',
    gradeLevel: 'Class 6-8',
    warehouseLocation: 'Ambala Cantt Depot',
    image: '/products/solar_tracker_overhead.jpg',
    gallery: [
      '/products/solar_tracker_overhead.jpg',
      '/products/solar_tracker_angled.jpg',
      '/products/solar_tracker_front.jpg',
      '/products/solar_tracker_rear.jpg',
      '/products/solar_tracker_side.jpg'
    ],
    shortDesc: 'Hands-on Solar Energy Experiment Kit with PV panel, multimeter, load cells & angle calibration apparatus.',
    description: 'Official Quotation Item 85 (Solar Energy Experiment Kit). Teaches renewable photovoltaic energy harvesting, tilt-angle irradiance calibration, and electrical load measurement using a PV panel, multimeter, and load apparatus.',
    features: ['Photovoltaic (PV) solar panel experimental rig', 'Digital multimeter & variable load test circuits', 'Solar tilt angle calibration stand for peak irradiance study', 'Compliant with Package A Item 85 specification'],
    whatsInBox: ['1x Photovoltaic Solar Panel Module', '1x Digital Multimeter & Load Test Assembly', '1x Angle Calibration Stand & Leads'],
    stock: 60,
    minStockAlert: 8,
    rating: 4.94,
    reviewsCount: 71
  },
  87: {
    name: 'Wanptek WPS305H 30V/5A Variable Adjustable DC Power Supply (ATL Item 87)',
    sku: 'BALKI-ATL-A87-WANPTEK',
    gradeLevel: 'All Grades',
    image: '/products/wanptek_dc_power_supply.png',
    shortDesc: 'High-precision 4-digit LED display benchtop variable switching DC regulated power supply (0–30V, 0–5A).',
    description: 'Laboratory benchtop DC regulated power supply for powering microcontrollers, testing motor currents, and verifying electronic prototypes with short-circuit and overload protection.',
    features: ['Continuous adjustment from 0 to 30 Volts and 0 to 5 Amperes', '4-digit LED display for voltage, current, and wattage', 'Constant Voltage (CV) and Constant Current (CC) switching', 'Short-circuit alarm with overload protection cutoff'],
    whatsInBox: ['1x Wanptek WPS305H Benchtop DC Power Supply Unit', '1x Pair of Output Test Leads', '1x AC Mains Cord'],
    stock: 35,
    minStockAlert: 4,
    rating: 4.94,
    reviewsCount: 62
  },
  107: {
    name: 'PMS7003 Sensor Module PM2.5 Air Particle Dust Sensor (ATL Item 107)',
    sku: 'BALKI-ATL-A107-PMS7003',
    gradeLevel: 'Class 9-10',
    image: '/products/environmental_station_lcd.jpg',
    shortDesc: 'Digital laser scattering PM2.5 / PM10 airborne particulate matter & dust concentration sensor with cable.',
    description: 'Official Quotation Item 107 (PMS7003 Sensor Module PM2.5 Air, Particle Dust Sensor with connecting cable). Uses laser scattering principles to deliver real-time suspended particulate concentration measurements across 0.3µm to 10µm particle sizes.',
    features: ['High-precision laser scattering PM1.0, PM2.5 & PM10 particulate sensing', 'Includes connecting cable for Arduino, ESP32 & Raspberry Pi UART interface', 'Ultra-thin metallic shielding housing reducing electromagnetic interference'],
    whatsInBox: ['1x PMS7003 PM2.5 Laser Dust Sensor Module', '1x Connecting Interface Cable & Breakout Adapter'],
    stock: 45,
    minStockAlert: 6,
    rating: 4.95,
    reviewsCount: 52
  },
  111: {
    name: 'OM LABS Bio-Tech Arduino STEM Kit (ATL Item 111)',
    sku: 'BALKI-ATL-A111-BIOTECH',
    gradeLevel: 'Class 9-10',
    warehouseLocation: 'Bengaluru Depot',
    image: 'https://images.unsplash.com/photo-1576086213369-97a306d36557?auto=format&fit=crop&w=800&q=80',
    shortDesc: 'Human physiology biometrics kit with EMG muscle sensor, SpO2 blood oxygen, heart pulse, temp & pH probes.',
    description: 'Bridges life sciences and embedded electronics. Students measure bio-potentials (EMG muscle flex signals), pulse oximetry, temperature, and pH telemetry.',
    features: ['EMG muscle sensor with surface electrodes', 'Pulse Oximeter (SpO2) and Heart-Rate sensing', 'Digital clinical temperature & pH measurement modules', 'Compatible with Arduino telemetry classroom dashboards'],
    whatsInBox: ['1x OM LABS Bio-Tech Arduino STEM Kit', 'EMG, Pulse Rate, SpO2, Temperature & pH Modules'],
    stock: 30,
    minStockAlert: 4,
    rating: 4.96,
    reviewsCount: 54
  },
  125: {
    name: 'Water Solenoid Valve (ATL Item 125 — Price Confirmation Required)',
    sku: 'BALKI-ATL-B14-VALVE',
    gradeLevel: 'Class 6-8',
    warehouseLocation: 'Bengaluru Depot',
    priceRequiresConfirmation: true,
    priceConfirmationReason: 'Quotation row 125 lists "Water Solenoid Valve" but carries the model description and unit rate (₹252.50) of YF-S201 Water Flow Sensor (Item 77). Exact solenoid valve specification and standalone unit price require confirmation.',
    shortDesc: 'Electrically actuated water control valve (ATL Item 125). Standalone model & unit price require confirmation.',
    description: 'Listed as Item 125 in Package B ("Water Solenoid Valve"). Because the source quotation duplicates the YF-S201 Water Flow Sensor model and rate (₹252.50) in row 125, standalone pricing is flagged for institutional confirmation rather than estimated.',
    features: ['Official ATL Package B Item 125 entry', 'Quotation mismatch flagged: requires solenoid valve model & price confirmation', 'Available via School Enquiry / PO Desk'],
    stock: 20,
    minStockAlert: 4,
    rating: 4.8,
    reviewsCount: 14
  },
  127: {
    name: 'JK42HS48-1684-01 NEMA17 Stepper Motor with A4988 Driver (ATL Items 127 & 128)',
    sku: 'BALKI-ATL-B16-NEMA17',
    gradeLevel: 'Class 9-10',
    warehouseLocation: 'Bengaluru Depot',
    mergedQuotationSNos: [127, 128],
    image: 'https://images.unsplash.com/photo-1581092580497-e0d23cbdf1dc?auto=format&fit=crop&w=800&q=80',
    shortDesc: 'High-torque 4.4 kg-cm NEMA17 hybrid stepper motor (round shaft) paired with A4988 stepper driver board.',
    description: 'Precision actuator for 3D printers, CNC plotters, and robotic arms. Consolidates identical Quotation Items 127 & 128 (JK42HS48-1684-01 NEMA17 4.4 kg-cm Stepper Motor with A4988 driver, ₹985.00 excl. GST).',
    features: ['Holding torque: 4.4 kg-cm (JK42HS48-1684-01, Round Shaft)', '1.8° step angle (200 steps per revolution)', 'Includes A4988 Stepper Motor Driver board', 'Quotation S.No 127 & S.No 128 consolidated unit listing'],
    whatsInBox: ['1x JK42HS48-1684-01 NEMA17 Stepper Motor', '1x A4988 Stepper Motor Driver Module'],
    stock: 110,
    minStockAlert: 15,
    rating: 4.88,
    reviewsCount: 82
  },
  132: {
    name: 'WitBlox AI Artificial Intelligence Robotic Science Kit (ATL Item 132)',
    sku: 'BALKI-ATL-B21-WITBLOX',
    gradeLevel: 'Class 6-8',
    warehouseLocation: 'Bengaluru Depot',
    image: '/products/robotic_arm_mobile_control.jpg',
    shortDesc: 'WitBlox 174-part interlocking modular AI & robotics science kit for 101+ hands-on student engineering projects.',
    description: 'Official Quotation Item 132 (Robotics DIY Kit — WitBlox AI Artificial Intelligence Robotic Science Kit, 174 Parts, 101+ Projects). Empowers students aged 8+ to build robots, automated machines, and sensor logic without complex soldering.',
    features: ['174 Interlocking electronic & mechanical parts for 101+ projects', 'Snap-fit modular logic blocks for rapid robotics prototyping', 'Supports AI vision, autonomous obstacle sensing & smart automation builds'],
    whatsInBox: ['1x WitBlox AI Robotic Science Kit (174 Parts)', '1x Power, Logic & Sensor Blox Modules', '1x Project Guide Book'],
    stock: 55,
    minStockAlert: 8,
    rating: 4.96,
    reviewsCount: 135
  },
  134: {
    name: 'Balki Smart 4WD Autonomous Navigation & Obstacle Avoidance Kit (ATL Item 134)',
    sku: 'BALKI-ATL-B23-AUTOROBOT',
    gradeLevel: 'Class 9-10',
    warehouseLocation: 'Bengaluru Depot',
    image: 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?auto=format&fit=crop&w=800&q=80',
    shortDesc: 'ESP32 programmable 4WD smart rover robot with ultrasonic obstacle avoidance, sensors & motor drivers.',
    description: 'Modular autonomous ground robotics development platform built for ATL competitions and RoboCup challenges. Students program PID control, ultrasonic navigation, and obstacle avoidance in Arduino C++ or MicroPython.',
    features: ['Onboard ESP32 dual-core robotics controller', 'High-torque 4WD chassis with precision motor drivers', 'Ultrasonic obstacle detection & telemetry control'],
    whatsInBox: ['1x 4WD Smart Robot Chassis with Geared Motors', '1x ESP32 Robotics Controller & Motor Driver', '1x Ultrasonic Sensor & Wiring Harness'],
    stock: 45,
    minStockAlert: 6,
    rating: 4.95,
    reviewsCount: 78
  },
  137: {
    name: 'EV Educational Prototype Kit (ATL Item 137)',
    sku: 'BALKI-ATL-B26-EVKIT',
    gradeLevel: 'Class 9-10',
    warehouseLocation: 'Bengaluru Depot',
    image: '/products/ev_educational_prototyping_kit.png',
    shortDesc: 'Educational Electric Vehicle (EV) workbench with DC motor, controller, battery pack & metal chassis.',
    description: 'Built for NEP 2020 clean mobility & EV curricula. Students assemble and test a functional electric vehicle drivetrain, studying motor controller torque curves and battery power delivery.',
    features: ['High-torque DC traction motor & dedicated motor controller', 'Rechargeable battery pack & heavy-duty EV chassis', 'Hands-on electric mobility & power electronics experiments'],
    whatsInBox: ['1x EV Scale Drive Chassis', '1x DC Traction Motor & Controller', '1x Battery Pack & Charger'],
    stock: 25,
    minStockAlert: 3,
    rating: 4.95,
    reviewsCount: 42
  },
  141: {
    name: 'Raspberry Pi 5 Model 8GB RAM Single Board Computer (ATL Item 141)',
    sku: 'BALKI-ATL-C01-RPI5-8GB',
    gradeLevel: 'Class 11-12',
    image: 'https://images.unsplash.com/photo-1629654297299-c8506221ca97?auto=format&fit=crop&w=800&q=80',
    shortDesc: '64-bit quad-core Arm Cortex-A76 processor @ 2.4GHz with 8GB LPDDR4X SDRAM and dual 4Kp60 display output.',
    description: 'Desktop-class single board computer for advanced edge AI, Linux computing, and OpenCV computer vision labs. Features 2.4GHz quad-core Cortex-A76 CPU, PCIe 2.0, and dual 4Kp60 micro-HDMI outputs.',
    features: ['2.4GHz quad-core 64-bit Arm Cortex-A76 CPU', '8GB LPDDR4X-4267 SDRAM', 'Dual 4Kp60 micro-HDMI display outputs with HDR', 'PCIe 2.0 interface for high-speed expansion'],
    whatsInBox: ['1x Raspberry Pi 5 Model 8GB RAM Board'],
    stock: 35,
    minStockAlert: 5,
    rating: 4.98,
    reviewsCount: 76
  },
  143: {
    name: 'Meta Quest 3S VR Headset 128GB with Controllers (ATL Item 143)',
    sku: 'BALKI-ATL-C03-QUEST3S',
    gradeLevel: 'Class 9-10',
    image: '/products/meta_quest_3s_vr.png',
    shortDesc: 'Standalone mixed reality AR/VR headset (128GB) with Touch Plus controllers for Unity & Unreal Engine labs.',
    description: 'Immerse students in interactive 3D STEM simulations, spatial geometry, and ARCore/Unity development using the Snapdragon XR2 Gen 2 standalone headset.',
    features: ['Full-color stereoscopic mixed-reality passthrough', 'Snapdragon XR2 Gen 2 processor with 128GB storage', 'Includes dual Touch Plus controllers', 'Compatible with Unity, Unreal Engine & WebXR'],
    whatsInBox: ['1x Meta Quest 3S 128GB Headset', '2x Touch Plus Controllers', '1x Power Adapter & Charging Cable'],
    stock: 18,
    minStockAlert: 2,
    rating: 4.96,
    reviewsCount: 58
  },
  144: {
    name: 'R307S Optical Fingerprint Reader Sensor Module (ATL Item 144)',
    sku: 'BALKI-ATL-C04-R307S',
    gradeLevel: 'Class 9-10',
    image: 'https://images.unsplash.com/photo-1563986768609-322da13575f3?auto=format&fit=crop&w=800&q=80',
    shortDesc: 'Optical biometric fingerprint recognition sensor with onboard DSP processing and UART serial interface.',
    description: 'Integrates optical fingerprint scanning, template storage (up to 1000 prints), and matching over UART serial for Arduino, ESP32, and Raspberry Pi attendance and security projects.',
    features: ['Stores up to 1000 fingerprint templates', 'UART serial interface compatible with Arduino & Raspberry Pi', 'High-accuracy optical DSP recognition'],
    whatsInBox: ['1x R307S Optical Fingerprint Sensor Module', '1x JST Connecting Harness'],
    stock: 40,
    minStockAlert: 5,
    rating: 4.9,
    reviewsCount: 39
  },
  147: {
    name: 'Official Arduino Tiny Machine Learning Kit AKX00028 Starter Bundle (ATL Item 147)',
    sku: 'BALKI-ATL-C07-TINYML',
    gradeLevel: 'Class 9-10',
    image: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=800&q=80',
    shortDesc: 'Official TinyML kit with Arduino Nano 33 BLE Sense, OV7675 camera module & custom carrier shield.',
    description: 'Developed with Harvard and TensorFlow to let students train deep neural network models and run inference directly on the nRF52840 Cortex-M4 microcontroller.',
    features: ['Arduino Nano 33 BLE Sense with 9-axis IMU, mic & gesture sensors', 'OV7675 Camera module + custom TinyML shield', 'Compatible with Edge Impulse & TensorFlow Lite Micro'],
    whatsInBox: ['1x Arduino Nano 33 BLE Sense', '1x OV7675 Camera Module', '1x Custom Carrier Shield & USB Cable'],
    stock: 28,
    minStockAlert: 4,
    rating: 4.92,
    reviewsCount: 48
  },
  148: {
    name: 'Creality K1C High-Speed CoreXY 3D Printer (ATL Item 148)',
    sku: 'BALKI-ATL-D01-K1C',
    gradeLevel: 'All Grades',
    image: '/products/creality_k1c_3d_printer.png',
    shortDesc: '600mm/s CoreXY enclosed 3D printer with AI camera, carbon-fiber filament capability & auto bed-leveling.',
    description: 'High-speed CoreXY enclosed 3D printer built for ATL rapid prototyping laboratories. Prints up to 600mm/s with an all-metal direct drive extruder, hardened nozzle for carbon-fiber filaments, and built-in AI monitoring camera.',
    features: ['Print speed up to 600mm/s (20,000mm/s² acceleration)', 'Enclosed 220 x 220 x 250 mm chamber', 'Supports PLA, PETG, ABS, TPU & Carbon-Fiber filaments', 'Integrated AI camera & hands-free auto bed-leveling'],
    whatsInBox: ['1x Creality K1C 3D Printer', '1x Starter Filament & Toolset', '1x PEI Build Plate & Power Cord'],
    stock: 22,
    minStockAlert: 2,
    rating: 4.97,
    reviewsCount: 165
  },
  166: {
    name: 'Mini Hacksaw Spare Blades Set (ATL Item 166 — Price Confirmation Required)',
    sku: 'BALKI-ATL-D19-MINIBLADES',
    gradeLevel: 'All Grades',
    priceRequiresConfirmation: true,
    priceConfirmationReason: 'Listed at ₹0.00 in Quotation Item 166 ("Included with Mini Hacksaw Frame — 10 spare blades" under Item 165 BUKU Mini 6" Hacksaw Frame). Standalone spare blade pack price requires confirmation.',
    shortDesc: '10-piece spare blades included with BUKU Mini 6" Hacksaw Frame (Item 165). Standalone unit price requires confirmation.',
    description: 'Quotation Item 166 specifies 10 spare Mini Hacksaw blades bundled at ₹0.00 with Item 165 (BUKU Mini 6-inch Hacksaw Frame + 10pcs Spare Blades at ₹226.25 excl. GST). Contact our procurement desk to confirm standalone blade pricing if needed separately.',
    features: ['Bundled at ₹0.00 with Item 165 (BUKU Mini 6" Hacksaw Frame)', 'Standalone pricing not specified in quotation', 'Request quote for bulk spare blade packs'],
    stock: 30,
    minStockAlert: 5,
    rating: 4.7,
    reviewsCount: 10
  }
};

function selectImageForLineItem(item: ATLLineItem): string {
  const n = `${item.atlItemName} ${item.offeredMakeModel}`.toLowerCase();
  if (n.includes('arduino uno')) return '/products/arduino_uno_r4_minima.png';
  if (n.includes('3d printer') || n.includes('creality')) return '/products/creality_k1c_3d_printer.png';
  if (n.includes('power supply') || n.includes('ups') || n.includes('buck module')) return '/products/wanptek_dc_power_supply.png';
  if (n.includes('solar')) return '/products/solar_tracker_overhead.jpg';
  if (n.includes('vr headset') || n.includes('quest')) return '/products/meta_quest_3s_vr.png';
  if (n.includes('ev ') || n.includes('electric vehicle')) return '/products/ev_educational_prototyping_kit.png';
  if (n.includes('soil') || n.includes('agri') || n.includes('water pump')) return '/products/smart_irrigation_flatlay.webp';
  if (n.includes('pms7003') || n.includes('air quality') || n.includes('mq')) return '/products/environmental_station_lcd.jpg';

  switch (item.category) {
    case 'microcontrollers':
      return 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=800&q=80';
    case 'sensors':
      return 'https://images.unsplash.com/photo-1555664424-778a1e5e1b48?auto=format&fit=crop&w=800&q=80';
    case 'robotics-mechanics':
      return 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?auto=format&fit=crop&w=800&q=80';
    case 'drone-3d':
      return 'https://images.unsplash.com/photo-1581092334651-ddf26d9a09d0?auto=format&fit=crop&w=800&q=80';
    case 'biology-anatomy':
      return 'https://images.unsplash.com/photo-1576086213369-97a306d36557?auto=format&fit=crop&w=800&q=80';
    case 'physics-lab':
    default:
      return 'https://images.unsplash.com/photo-1517077304055-6e89abbf09b0?auto=format&fit=crop&w=800&q=80';
  }
}

function inferGradeLevel(item: ATLLineItem): GradeLevel {
  if (item.packageCode === 'C') return 'Class 9-10';
  if (item.unitRate >= 10000) return 'All Grades';
  if (item.category === 'microcontrollers') return 'Class 6-8';
  if (item.category === 'robotics-mechanics') return 'Class 6-8';
  if (item.category === 'drone-3d') return 'All Grades';
  return 'All Grades';
}

function buildDisplayName(item: ATLLineItem, override?: CuratedProductOverride): string {
  if (override?.name) return override.name;
  const genericModels = new Set([
    'assorted resistor kit (600 pcs)',
    'assorted capacitor kit',
    'large buzzer',
    'hook-up wire 400m red+black',
    'diode/transistor assortment kit',
    'assorted switch kit (100 pcs)',
    'force sensitive resistor',
    '10000mah power bank',
    'flame sensor module',
    'turbidity sensor with module',
    'sd card reading writing module for arduino',
    'micro sd card reader module',
    'long nose pliers 4.5"',
    'external straight pliers 4.5"',
    '6-pc non-magnetic tweezer set',
    'filament storage box with humidity seals'
  ]);
  const modelClean = item.offeredMakeModel.trim();
  const base = genericModels.has(modelClean.toLowerCase())
    ? `${item.atlItemName} – ${modelClean}`
    : modelClean;
  return `${base} (ATL Item ${item.sNo})`;
}

function buildIndividualQuotationProduct(item: ATLLineItem): Product {
  const override = CURATED_LINE_ITEM_OVERRIDES[item.sNo];
  const requiresConfirm = Boolean(override?.priceRequiresConfirmation) || item.unitRate <= 0;
  const basePrice = requiresConfirm ? 0 : roundPaise(item.unitRate);
  const gstAmount = requiresConfirm ? 0 : roundPaise(basePrice * 0.18);
  const inclGstPrice = requiresConfirm ? 0 : roundPaise(basePrice * 1.18);

  const pkgTitleMap: Record<ATLLineItem['packageCode'], string> = {
    A: 'Package A (Electronics & IoT)',
    B: 'Package B (Robotics & Automation)',
    C: 'Package C (AI/ML & Computer Vision)',
    D: 'Package D (3D Printing & Prototyping)'
  };

  const defaultSku = `BALKI-ATL-${item.packageCode}${String(item.sNo).padStart(3, '0')}`;
  const displayName = buildDisplayName(item, override);
  const image = override?.image || selectImageForLineItem(item);

  return {
    id: `mat-prod-${item.sNo}`,
    name: displayName,
    category: item.category,
    gradeLevel: override?.gradeLevel || inferGradeLevel(item),
    price: inclGstPrice,
    originalPrice: inclGstPrice,
    itemKind: 'product',
    basePriceExclGst: basePrice,
    gstRate: 18,
    gstAmount,
    priceRequiresConfirmation: requiresConfirm,
    priceConfirmationReason: override?.priceConfirmationReason,
    packageCode: item.packageCode,
    quotationNo: `BT/ATL/2026-27/${item.packageCode}-001`,
    quotationSNo: item.sNo,
    mergedQuotationSNos: override?.mergedQuotationSNos,
    offeredMakeModel: item.offeredMakeModel,
    componentType: item.type,
    rating: override?.rating ?? 4.88,
    reviewsCount: override?.reviewsCount ?? Math.max(12, (item.sNo * 7) % 65 + 14),
    stock: override?.stock ?? Math.max(25, item.qty * 3),
    minStockAlert: override?.minStockAlert ?? 5,
    sku: override?.sku || defaultSku,
    warehouseLocation:
      override?.warehouseLocation ||
      (item.packageCode === 'B' ? 'Bengaluru Depot' : 'Hyderabad Central Logistics Hub'),
    image,
    gallery: override?.gallery || [image],
    shortDesc:
      override?.shortDesc ||
      `${item.atlItemName}: ${item.offeredMakeModel} (${item.type} · ${pkgTitleMap[item.packageCode]}).`,
    description:
      override?.description ||
      `Genuine AIM ATL Guidelines (2026) standalone unit listed under ${pkgTitleMap[item.packageCode]} (S.No ${item.sNo}, Requirement: "${item.atlItemName}"). Offered Make/Model: ${item.offeredMakeModel}. Quotation Base Rate: ₹${basePrice.toLocaleString('en-IN', { minimumFractionDigits: 2 })} (Excl. 18% GST) | Price Incl. 18% GST: ₹${inclGstPrice.toLocaleString('en-IN', { minimumFractionDigits: 2 })}.`,
    features: override?.features || [
      `ATL Requirement: ${item.atlItemName} (Quotation S.No ${item.sNo})`,
      `Offered Make & Model: ${item.offeredMakeModel}`,
      `Classification: ${item.type} · Included in ${pkgTitleMap[item.packageCode]}`,
      requiresConfirm
        ? 'Standalone unit price requires procurement desk confirmation'
        : `Quotation Base Rate: ₹${basePrice.toLocaleString('en-IN', { minimumFractionDigits: 2 })} Excl. GST (₹${inclGstPrice.toLocaleString('en-IN', { minimumFractionDigits: 2 })} Incl. 18% GST)`
    ],
    whatsInBox: override?.whatsInBox || [
      `1x ${item.offeredMakeModel}`,
      'Official Balki Quality Check & ATL Compliance Tag'
    ],
    nepAligned: true,
    atlCertified: true,
    warrantyMonths: item.type === 'Non-Consumable' ? 12 : 6
  };
}

const QUOTATION_INDIVIDUAL_PRODUCTS: Product[] = ALL_ATL_LINE_ITEMS
  .filter((item) => !SKIPPED_DUPLICATE_SNOS.has(item.sNo))
  .map(buildIndividualQuotationProduct);

// Existing verified standalone STEM & Science Lab Kits
const STANDALONE_VERIFIED_KITS: Product[] = [
  {
    id: 'kit-j-01',
    name: 'Junior Tinkerer: Snap-Circuit & Magnetic Electronics Discovery Kit',
    category: 'grade-kits',
    gradeLevel: 'Class 3-5',
    price: 3299,
    originalPrice: 3299,
    itemKind: 'product',
    basePriceExclGst: roundPaise(3299 / 1.18),
    gstRate: 18,
    gstAmount: roundPaise(3299 - 3299 / 1.18),
    componentType: 'Non-Consumable',
    rating: 4.95,
    reviewsCount: 84,
    stock: 45,
    minStockAlert: 5,
    sku: 'BALKI-GRD-J01-SNAP',
    warehouseLocation: 'Hyderabad Central Logistics Hub',
    image: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=800&q=80',
    shortDesc: 'Tool-free modular magnetic snaps for elementary students to explore lights, switches, buzzers, and motor circuits safely.',
    description: 'Designed for NEP 2020 experiential foundational science in primary grades. Children connect magnetic conductive blocks to build over 50 projects including sirens, fan propellers, and light-sensitive lamps without soldering.',
    features: ['100% Shock-proof magnetic clip-and-lock modular components', 'Build over 50 interactive circuit experiments with pictorial guides', 'Includes colorful LEDs, touch switches, light sensor, and propeller fan', 'Runs on 2x AA batteries with built-in short-circuit protection'],
    whatsInBox: ['1x Magnetic Baseboard Grid', '30x Snap-Together Circuit Modules', '1x Illustrated 64-Page Full Color Experiment Guide', '2x AA Safety Battery Enclosure'],
    nepAligned: true,
    atlCertified: true,
    warrantyMonths: 12
  },
  {
    id: 'kit-j-02',
    name: 'Eco-Green Renewable Solar & Wind Clean Energy Explorer Kit',
    category: 'grade-kits',
    gradeLevel: 'Class 3-5',
    price: 2499,
    originalPrice: 2499,
    itemKind: 'product',
    basePriceExclGst: roundPaise(2499 / 1.18),
    gstRate: 18,
    gstAmount: roundPaise(2499 - 2499 / 1.18),
    componentType: 'Non-Consumable',
    rating: 4.91,
    reviewsCount: 62,
    stock: 40,
    minStockAlert: 6,
    sku: 'BALKI-GRD-J02-ECO',
    warehouseLocation: 'Bengaluru Depot',
    image: 'https://images.unsplash.com/photo-1508873696983-2df5293cb39f?auto=format&fit=crop&w=800&q=80',
    shortDesc: 'Hands-on solar turbine and mini wind generator kit demonstrating clean energy conversion and storage.',
    description: 'Inspires early climate science and clean engineering. Young tinkerers build functional solar cars, revolving wind turbines, and hydro-wheel stations while observing voltage generation.',
    features: ['Assemble 6 distinct working clean-energy models', 'Photovoltaic silicon solar cell + micro-generator wind turbine blade', 'Visual LED meter showing real-time green energy generation', 'Durable non-toxic ABS interlocking modular mechanical pieces'],
    whatsInBox: ['1x High-Efficiency Micro Solar Cell', '1x Aerodynamic Wind Turbine with Generator Hub', '1x Solar Rover Chassis & Wheels', '1x Multimeter Test Cable'],
    nepAligned: true,
    atlCertified: true,
    warrantyMonths: 12
  },
  {
    id: 'kit-chem-01',
    name: 'Advanced Chemistry Glassware & Organic Synthesis Workstation Set',
    category: 'chemistry-lab',
    gradeLevel: 'Class 9-10',
    price: 11499,
    originalPrice: 11499,
    itemKind: 'product',
    basePriceExclGst: roundPaise(11499 / 1.18),
    gstRate: 18,
    gstAmount: roundPaise(11499 - 11499 / 1.18),
    componentType: 'Non-Consumable',
    rating: 4.93,
    reviewsCount: 37,
    stock: 20,
    minStockAlert: 3,
    sku: 'BALKI-LAB-CH01-GLASS',
    warehouseLocation: 'Ambala Cantt Depot',
    image: 'https://images.unsplash.com/photo-1579154204601-01588f351e67?auto=format&fit=crop&w=800&q=80',
    shortDesc: 'Borosilicate 3.3 laboratory distillation apparatus, titration burettes, test tubes, heating mantle & safety ware.',
    description: 'Conforms to CBSE and state board senior laboratory standards. Constructed from thermal shock-resistant Borosilicate 3.3 glass with standardized 24/40 ground glass joints for distillation, titration, and analysis.',
    features: ['Class A ASTM calibrated volumetric flasks, graduated cylinders, and burettes', 'Thermal shock resistant Borosilicate 3.3 glass rated to 500°C', '24/40 Precision ground joints for leak-free distillation', 'Includes heavy cast-iron retort stands, clamps, and splash goggles'],
    whatsInBox: ['1x 24/40 Borosilicate Distillation Column Set', '1x 500ml Round Bottom Flask & Liebig Condenser', '1x 50ml Precision Burette with PTFE Stopcock', '12x Borosilicate Test Tubes with Rack', '2x Chemical Splash Goggles & Nitrile Gloves'],
    nepAligned: true,
    atlCertified: true,
    warrantyMonths: 12
  },
  {
    id: 'kit-opt-01',
    name: 'Research Binocular Biological Compound Microscope 1600X Lab Set',
    category: 'microscopes-optics',
    gradeLevel: 'Class 11-12',
    price: 18999,
    originalPrice: 18999,
    itemKind: 'product',
    basePriceExclGst: roundPaise(18999 / 1.18),
    gstRate: 18,
    gstAmount: roundPaise(18999 - 18999 / 1.18),
    componentType: 'Non-Consumable',
    rating: 4.97,
    reviewsCount: 51,
    stock: 18,
    minStockAlert: 2,
    sku: 'BALKI-LAB-OP01-MICROSCOPE',
    warehouseLocation: 'Ambala Cantt Depot',
    image: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=800&q=80',
    shortDesc: 'Professional 1600X optical compound microscope with dual LED illumination, mechanical stage & 5MP USB digital camera.',
    description: 'Delivers crystal-clear magnification of cellular mitosis, microbiology specimens, and histology slides. Features an adjustable Siedentopf binocular head, coaxial focus, Abbe 1.25 NA condenser, and 5MP USB camera.',
    features: ['Magnification range: 40X to 1600X with DIN achromatic optics', 'Coaxial coarse & fine focusing with 0.002mm precision', 'Dual-layer mechanical stage with X-Y vernier controls', 'Includes 5.0MP USB digital microscope camera with software'],
    whatsInBox: ['1x Binocular Microscope Body with 4x DIN Objectives', '2x Pairs of Widefield Eyepieces (WF10X & WF16X)', '1x 5MP USB Digital Eyepiece Camera', '1x Immersion Oil Bottle & 50x Slides'],
    nepAligned: true,
    atlCertified: true,
    warrantyMonths: 24
  },
  {
    id: 'kit-math-01',
    name: 'NEP Experiential Mathematics & Solid Geometry Manipulatives Kit',
    category: 'mathematics-lab',
    gradeLevel: 'Class 6-8',
    price: 4899,
    originalPrice: 4899,
    itemKind: 'product',
    basePriceExclGst: roundPaise(4899 / 1.18),
    gstRate: 18,
    gstAmount: roundPaise(4899 - 4899 / 1.18),
    componentType: 'Non-Consumable',
    rating: 4.9,
    reviewsCount: 43,
    stock: 35,
    minStockAlert: 4,
    sku: 'BALKI-LAB-MT01-GEOM',
    warehouseLocation: 'Hyderabad Central Logistics Hub',
    image: 'https://images.unsplash.com/photo-1509228468518-180dd4864904?auto=format&fit=crop&w=800&q=80',
    shortDesc: 'Physical geometry apparatus: transparent 3D volume dissection sets, clinometers, Napier bones & algebraic tiles.',
    description: 'Transforms abstract mathematics into tactile intuition aligned with NEP 2020. Students verify Pythagoras theorem, volume equivalence, and coordinate geometry hands-on.',
    features: ['Transparent hollow geometric solids for liquid volume ratios', 'Precision metal trigonometric clinometer', 'Color-coded magnetic algebraic tiles', 'Pythagoras theorem verification balance apparatus'],
    whatsInBox: ['14x Transparent Geometric Volume Solids', '1x Metal Clinometer with Base', '1x Set of 100 Magnetic Algebraic Tiles', '1x Napier Bones Set & Coordinate Board'],
    nepAligned: true,
    atlCertified: true,
    warrantyMonths: 12
  }
];

// Internal Calibration & Benchmark Verification Items (hidden from public customer Shop grid, preserved for backend/threshold tests)
const BENCHMARK_VERIFICATION_ITEMS: Product[] = [
  {
    id: 'test-item-999',
    name: 'Starter Sensor & Resistor Module (₹999 Small Order Calibration)',
    category: 'sensors',
    gradeLevel: 'Class 6-8',
    price: 849,
    originalPrice: 849,
    itemKind: 'product',
    basePriceExclGst: roundPaise(849 / 1.18),
    gstRate: 18,
    isBenchmarkItem: true,
    rating: 5.0,
    reviewsCount: 12,
    stock: 50,
    minStockAlert: 5,
    sku: 'BALKI-TEST-0999',
    warehouseLocation: 'Hyderabad Central Logistics Hub',
    image: 'https://images.unsplash.com/photo-1517077304055-6e89abbf09b0?auto=format&fit=crop&w=800&q=80',
    shortDesc: 'Calibrated benchmark product resulting in ₹999.00 order total with 18% GST and standard shipping.',
    description: 'Precision test bundle for verifying Small Order automatic checkout path (< ₹5,000 threshold).',
    features: ['Evaluates to ₹999 final amount with 18% IGST and shipping'],
    whatsInBox: ['1x Sensor calibration module'],
    nepAligned: true,
    atlCertified: true,
    warrantyMonths: 12
  },
  {
    id: 'test-item-4999',
    name: 'Advanced Robotic Actuator & Servo Hub (₹4,999 Small Order Maximum)',
    category: 'robotics-mechanics',
    gradeLevel: 'Class 9-10',
    price: 4999,
    originalPrice: 4999,
    itemKind: 'product',
    basePriceExclGst: roundPaise(4999 / 1.18),
    gstRate: 18,
    isBenchmarkItem: true,
    rating: 5.0,
    reviewsCount: 15,
    stock: 40,
    minStockAlert: 4,
    sku: 'BALKI-TEST-4999',
    warehouseLocation: 'Hyderabad Central Logistics Hub',
    image: 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?auto=format&fit=crop&w=800&q=80',
    shortDesc: 'Calibrated benchmark product resulting in ₹4,999.00 order total with free insured shipping.',
    description: 'Precision test bundle for verifying upper bound of Small Order automatic payment checkout (< ₹5,000 threshold).',
    features: ['Evaluates to ₹4,999.00 final amount'],
    whatsInBox: ['2x High-torque digital servos'],
    nepAligned: true,
    atlCertified: true,
    warrantyMonths: 12
  },
  {
    id: 'test-item-5000',
    name: 'Modular Microcontroller Laboratory Bench (₹5,000 Exact Threshold)',
    category: 'microcontrollers',
    gradeLevel: 'Class 11-12',
    price: 5000,
    originalPrice: 5000,
    itemKind: 'product',
    basePriceExclGst: roundPaise(5000 / 1.18),
    gstRate: 18,
    isBenchmarkItem: true,
    rating: 5.0,
    reviewsCount: 18,
    stock: 35,
    minStockAlert: 3,
    sku: 'BALKI-TEST-5000',
    warehouseLocation: 'Hyderabad Central Logistics Hub',
    image: 'https://images.unsplash.com/photo-1555680202-c86f0e12f086?auto=format&fit=crop&w=800&q=80',
    shortDesc: 'Calibrated benchmark product resulting in ₹5,000.00 exact threshold order total.',
    description: 'Precision test bundle for verifying exact ₹5,000 threshold requirement.',
    features: ['Evaluates to exact ₹5,000.00 final amount'],
    whatsInBox: ['1x Bench microcontroller station'],
    nepAligned: true,
    atlCertified: true,
    warrantyMonths: 12
  },
  {
    id: 'test-item-5500',
    name: 'Autonomous Robotics Navigation & Lidar Station (₹5,500 High-Value Order)',
    category: 'robotics-mechanics',
    gradeLevel: 'Class 11-12',
    price: 5500,
    originalPrice: 5500,
    itemKind: 'product',
    basePriceExclGst: roundPaise(5500 / 1.18),
    gstRate: 18,
    isBenchmarkItem: true,
    rating: 5.0,
    reviewsCount: 22,
    stock: 30,
    minStockAlert: 3,
    sku: 'BALKI-TEST-5500',
    warehouseLocation: 'Hyderabad Central Logistics Hub',
    image: 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?auto=format&fit=crop&w=800&q=80',
    shortDesc: 'Calibrated benchmark product resulting in ₹5,500.00 high-value order total.',
    description: 'Precision test bundle for verifying Large Order approval workflow above threshold (₹5,500).',
    features: ['Evaluates to ₹5,500.00 final amount'],
    whatsInBox: ['1x Autonomous robotic controller'],
    nepAligned: true,
    atlCertified: true,
    warrantyMonths: 12
  }
];

export const ATL_INDIVIDUAL_PRODUCTS: Product[] = [
  ...QUOTATION_INDIVIDUAL_PRODUCTS,
  ...STANDALONE_VERIFIED_KITS
];

export const ATL_PRODUCTS: Product[] = [
  ...ATL_PACKAGES,
  ...ATL_INDIVIDUAL_PRODUCTS,
  ...BENCHMARK_VERIFICATION_ITEMS
];

export const ATL_INVENTORY: InventoryItem[] = ATL_PRODUCTS.filter((p) => !p.isBenchmarkItem).map((p) => ({
  sku: p.sku,
  name: p.name,
  category: p.category,
  currentStock: p.stock,
  minimumThreshold: p.minStockAlert,
  warehouse: p.warehouseLocation,
  unitCost: roundPaise(p.price * 0.75),
  sellingPrice: p.price,
  lastRestocked: '2026-10-10',
  status: p.stock <= p.minStockAlert ? 'Low Stock' : 'In Stock'
}));
