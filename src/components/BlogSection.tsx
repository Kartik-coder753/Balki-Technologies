import React, { useState } from 'react';
import { CaseStudyBlog, Product } from '../types';
import { CaseStudyModal } from './CaseStudyModal';
import { initialCaseStudyBlogs } from '../data/blogAndReviewsData';
import { BlogFeedSection } from './BlogFeedSection';

interface BlogSectionProps {
  caseStudies?: CaseStudyBlog[];
  products: Product[];
  onSelectProduct: (product: Product) => void;
  onAddToCart?: (product: Product, quantity?: number) => void;
  onExploreShop: () => void;
}

const scientificGuides: CaseStudyBlog[] = [
  {
    id: 'guide-1',
    slug: 'choosing-physics-lab-equipment-cbse-icse',
    title:
      'Precision Physics Lab Equipment: Optical Benches, Solar Tracking & Optics Standards for CBSE & ICSE',
    subtitle:
      'A practical buyer guide for science educators: key tolerances, aluminum rails, photovoltaic instrumentation, and diode laser safety standards.',
    category: 'NEP 2020 Research',
    clientOrCompany: 'Science Faculty Association & Balki Research Group',
    location: 'Balki Engineering & Scientific Labs',
    publishedDate: 'September 2, 2026',
    readTimeMinutes: 7,
    coverImage: '/products/solar_tracker_angled.jpg',
    productsUsed: [
      {
        id: 'prod-11',
        name: 'SRROBOTICS Single Axis Solar Tracking System Hand Made 100% Working Project',
        sku: 'BALKI-EXP-11-SOLARTRK',
        category: 'physics-lab',
        image: '/products/solar_tracker_overhead.jpg',
        price: 1599
      }
    ],
    keyMetrics: [
      { label: 'Optical Tolerance', value: '±0.02mm', detail: 'Laser etched scale precision' },
      { label: 'Schools Audited', value: '180 Labs', detail: 'Physics experiment setup compliance' },
      { label: 'Eye Safety', value: 'Class 2 <1mW', detail: 'Safe 650nm classroom laser diode' }
    ],
    executiveSummary:
      'Physics laboratory experiments often suffer from misaligned optical mounts and inaccurate scale markings that cause student measurement discrepancies. This comprehensive guide outlines the technical criteria for purchasing durable optical rails, high-refraction borosilicate prisms, and child-safe diode lasers that meet NEP 2020 inquiry mandates.',
    challenge:
      'Secondary school physics teachers report that up to 35% of student lab practical time is wasted leveling warped optical benches and aligning wobbly lens holders.',
    solution:
      'Adopting extruded anodized aluminum optical rails with leveling thumb screws and heavy-gauge zinc alloy lens carriers maintains sub-millimeter axial alignment across hundreds of student trials.',
    outcomes: [
      'Student focal length measurement error dropped from 14% to under 1.8%.',
      'Classroom setup duration reduced from 20 minutes to 3 minutes.',
      '100% compliance with CBSE Class 11 and 12 optics practical syllabus.'
    ],
    fullArticle: `## Why Optical Rail Design Dictates Practical Success
When students calculate the refractive index of glass prisms or verify the lens maker formula, structural stability is paramount. Standard optical rails often deform over years of school storage, causing lenses to tilt out of the optical axis.

## 3 Critical Evaluation Checkpoints for School Labs
- **Extruded Aluminum with Laser-Etched Rules:** Silk-screened ink wears off after a semester of student finger friction. Laser-etched millimeter scales remain crisp for decades.
- **Dual-Contact Upright Clamps:** Ensure each carrier features lateral set-screws rather than single top friction pins, preventing lens holders from shifting when touched.
- **Safe Diode Illumination:** Replace antiquated incandescent bulb housing with safe, battery/USB-powered 650nm Class 2 red diode laser sources.`,
    quote: {
      text: 'Having properly calibrated optical benches transformed our optics practicals from a frustrating chore into an inspiring visual revelation for our Class 12 students.',
      author: 'Prof. Harishankar Dixit',
      role: 'Head of Physics Department, Ambala Model Senior Secondary School'
    }
  },
  {
    id: 'guide-2',
    slug: 'environmental-sensing-and-biology-instrumentation',
    title:
      'Hands-On Environmental Sensing & Life Science Lab Instrumentation for Classes 6-12',
    subtitle:
      'Combining digital air quality probes, automated irrigation sensors, and tactile lab models for inquiry-led biology and earth science.',
    category: 'School Case Study',
    clientOrCompany: 'Indian Biological Sciences Curriculum Consortium',
    location: 'Bengaluru & Hyderabad Innovation Centers',
    publishedDate: 'August 14, 2026',
    readTimeMinutes: 5,
    coverImage: '/products/environmental_station_lcd.jpg',
    productsUsed: [
      {
        id: 'prod-12',
        name: 'smart irrigation soil moisture sensor arduino water pump kit',
        sku: 'BALKI-EXP-12-SMARTIRR',
        category: 'biology-anatomy',
        image: '/products/smart_irrigation_flatlay.webp',
        price: 999
      },
      {
        id: 'prod-9',
        name: 'TESTIN ELECTRONICS Smart AIR Quality Monitoring System',
        sku: 'BALKI-EXP-09-ENVIROAIR',
        category: 'sensors',
        image: '/products/environmental_station_lcd.jpg',
        price: 1799
      }
    ],
    keyMetrics: [
      { label: 'Concept Recall', value: '+240%', detail: 'Compared to textbook cross-section illustrations' },
      { label: 'Student Engagement', value: '98%', detail: 'Active participation in lab sessions' },
      { label: 'System Durability', value: '10+ Years', detail: 'Modular classroom-ready components' }
    ],
    executiveSummary:
      'Combining tactile biology kits with calibrated digital environmental sensors helps students connect plant transpiration, soil hydration, and atmospheric gas composition to measurable classroom datasets.',
    challenge:
      'Students consistently struggled to connect abstract textbook ecological cycles with live quantitative variables like humidity, VOC concentration, and soil moisture tension.',
    solution:
      'Equipping school science labs with modular air quality monitors, smart irrigation kits, and high-magnification optics creates seamless macroscopic-to-digital science workflows.',
    outcomes: [
      'Practical data interpretation accuracy on term evaluations increased substantially.',
      'Enabled multi-week student-led environmental telemetry projects across campus gardens.',
      'Facilitated cooperative small-group lab sprints aligned with NEP 2020 inquiry standards.'
    ],
    fullArticle: `## The Cognitive Power of Tactile & Digital Lab Integration
Educational research shows that pairing physical laboratory apparatus with live digital sensor readouts strengthens analytical retention compared to passive diagram memorization.

## Biology & Environmental Lab Best Practices
- **Step 1: Live Baseline Logging:** Record classroom temperature, humidity, and air quality baselines on the LCD monitor before lab trials.
- **Step 2: Closed-Loop Moisture Experiments:** Compare plant growth across manually watered vs. soil-sensor automated irrigation beds.
- **Step 3: Quantitative Reflection:** Have student teams graph sensor readings and explain biological drivers behind daily fluctuations.`,
    quote: {
      text: 'Our students finally see how biological systems respond to real physical variables in real time. The hands-on telemetry element is indispensable.',
      author: 'Dr. Meenakshi Sunderam',
      role: 'Senior Biology PGT, Army Public School'
    }
  }
];

export const BlogSection: React.FC<BlogSectionProps> = ({
  caseStudies = initialCaseStudyBlogs,
  products,
  onSelectProduct,
  onAddToCart,
  onExploreShop
}) => {
  const [activeArticleModal, setActiveArticleModal] = useState<CaseStudyBlog | null>(null);

  return (
    <div className="balki-blog-shell rounded-[24px] sm:rounded-[32px] border border-[#1E2E52] shadow-2xl overflow-hidden mb-14">
      <BlogFeedSection
        labGuides={scientificGuides}
        caseStudies={caseStudies}
        onOpenCaseStudy={(study) => setActiveArticleModal(study)}
      />

      {activeArticleModal && (
        <CaseStudyModal
          study={activeArticleModal}
          products={products}
          onClose={() => setActiveArticleModal(null)}
          onAddToCart={(prod, qty) => {
            onAddToCart?.(prod, qty);
          }}
          onBuyNow={(prod, qty) => {
            onAddToCart?.(prod, qty);
            setActiveArticleModal(null);
            onExploreShop();
          }}
          onSelectProduct={(prod) => {
            setActiveArticleModal(null);
            onSelectProduct(prod);
          }}
        />
      )}
    </div>
  );
};
