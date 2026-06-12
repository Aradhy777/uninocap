import { University } from "./types";

export const initialUniversities: University[] = [
  {
    id: "apex-tech",
    name: "Apex Technology Institute (ApexTech)",
    location: "Metro City, MC",
    overallRating: 4.8,
    established: 1965,
    studentPopulation: 14200,
    description: "ApexTech is an elite technical research powerhouse known for cutting-edge computing, cutting-edge engineering labs, and unrivaled industry integration.",
    departments: [
      {
        name: "Computer Science & Engineering",
        rating: 4.9,
        metrics: {
          teachingQuality: 4.8,
          researchOutput: 5.0,
          careerOutcomes: 4.9,
          studentSupport: 3.8,
          facilities: 4.9,
          diversity: 3.7,
        },
        highlights: [
          "98% career placement rate within 3 months of graduation",
          "Exclusive recruitment pipelines to silicon valley and tech startups",
          "State-of-the-art Generative AI research cluster",
          "Average starting salary of $115,000"
        ],
        admissionRatio: "9%",
        annualTuition: 54000,
        accreditation: "ABET Accredited - Excellent Standing",
        studentReviews: [
          {
            id: "review-1",
            author: "Lara Croft",
            role: "Alumni",
            rating: 5,
            comment: "The curriculum is intense but it completely prepares you for the tech industry. Recruiters love ApexTech grads.",
            metricRatings: { teachingQuality: 5, careerOutcomes: 5 },
            timestamp: "2026-03-12"
          },
          {
            id: "review-2",
            author: "Marcus Vance",
            role: "Current Student",
            rating: 4,
            comment: "World-class facilities and brilliant peers. Student support is somewhat lacking due to high-competitive environment, but the outcomes are undeniable.",
            metricRatings: { teachingQuality: 4, careerOutcomes: 5 },
            timestamp: "2026-05-20"
          }
        ]
      },
      {
        name: "Mechanical & Aerospace Engineering",
        rating: 4.7,
        metrics: {
          teachingQuality: 4.5,
          researchOutput: 4.8,
          careerOutcomes: 4.7,
          studentSupport: 4.0,
          facilities: 4.9,
          diversity: 3.5,
        },
        highlights: [
          "Partnership with major aerospace corporations on commercial spaceflight",
          "Propulsion research testing facility on-campus",
          "Ranked #3 nationally for engineering publications"
        ],
        admissionRatio: "14%",
        annualTuition: 52000,
        accreditation: "ABET Accredited - Commended Standing",
        studentReviews: [
          {
            id: "review-3",
            author: "Alex Mercer",
            role: "Current Student",
            rating: 4.5,
            comment: "Hands-on projects from year one. The wind tunnels are epic.",
            metricRatings: { teachingQuality: 4, careerOutcomes: 5 },
            timestamp: "2026-04-15"
          }
        ]
      }
    ]
  },
  {
    id: "horizon-state",
    name: "Horizon State University (HSU)",
    location: "Oakwood Valley, OV",
    overallRating: 4.2,
    established: 1892,
    studentPopulation: 42500,
    description: "Horizon State is a comprehensive public university committed to high-quality affordable education, diverse student community, and active student-centric campus culture.",
    departments: [
      {
        name: "Computer Science & Engineering",
        rating: 4.1,
        metrics: {
          teachingQuality: 4.2,
          researchOutput: 3.9,
          careerOutcomes: 4.1,
          studentSupport: 4.5,
          facilities: 4.0,
          diversity: 4.7,
        },
        highlights: [
          "Affordable tuition with extensive instate benefits",
          "Rich, high-impact peer mentoring and student success program",
          "Strong regional employer network and high job placement in local startups"
        ],
        admissionRatio: "62%",
        annualTuition: 12500,
        accreditation: "ABET Accredited",
        studentReviews: [
          {
            id: "review-4",
            author: "Devon Carter",
            role: "Current Student",
            rating: 4,
            comment: "Classes can be large, but the professors are very approachable and run amazing help labs. Diversity makes discussions really interesting.",
            metricRatings: { teachingQuality: 4, careerOutcomes: 4 },
            timestamp: "2026-02-18"
          }
        ]
      },
      {
        name: "Business & Finance",
        rating: 4.4,
        metrics: {
          teachingQuality: 4.5,
          researchOutput: 4.0,
          careerOutcomes: 4.4,
          studentSupport: 4.3,
          facilities: 4.5,
          diversity: 4.6,
        },
        highlights: [
          "Equipped with modern Bloomberg Terminal stock lab",
          "High representation of HSU graduates in regional banks and consultancy firms",
          "Active entrepreneurial incubator on campus supporting student business startups"
        ],
        admissionRatio: "45%",
        annualTuition: 13500,
        accreditation: "AACSB Accredited - High Standing",
        studentReviews: [
          {
            id: "review-5",
            author: "Sophia Sterling",
            role: "Alumni",
            rating: 5,
            comment: "The cohort system in finance was fantastic. We got so many interview opportunities. HSU Business is highly underrated!",
            metricRatings: { teachingQuality: 5, careerOutcomes: 5 },
            timestamp: "2026-01-10"
          }
        ]
      }
    ]
  },
  {
    id: "beacon-liberal",
    name: "Beacon Liberal Arts College",
    location: "Saratoga Springs, NY",
    overallRating: 4.6,
    established: 1823,
    studentPopulation: 2800,
    description: "Beacon College is a historic liberal arts college emphasizing personal intellectual mentoring, collaborative undergraduate research, and interdisciplinary excellence.",
    departments: [
      {
        name: "Humanities & Social Sciences",
        rating: 4.8,
        metrics: {
          teachingQuality: 5.0,
          researchOutput: 3.5,
          careerOutcomes: 4.2,
          studentSupport: 4.9,
          facilities: 4.5,
          diversity: 4.6,
        },
        highlights: [
          "Typical class size is under 15 students",
          "Mandatory senior original thesis with one-on-one professor advisor",
          "100% of students participate in funded internships or studies abroad"
        ],
        admissionRatio: "22%",
        annualTuition: 48000,
        accreditation: "Middle States Accredited - High Commendation",
        studentReviews: [
          {
            id: "review-6",
            author: "Nora Vance",
            role: "Current Student",
            rating: 5,
            comment: "Incredible attention from professors. They treat you like junior research colleagues. My perspective on sociology has completely evolved.",
            metricRatings: { teachingQuality: 5, careerOutcomes: 4 },
            timestamp: "2026-05-11"
          }
        ]
      },
      {
        name: "Computer Science & Quantitative Analysis",
        rating: 4.3,
        metrics: {
          teachingQuality: 4.7,
          researchOutput: 3.8,
          careerOutcomes: 4.2,
          studentSupport: 4.8,
          facilities: 4.2,
          diversity: 4.5,
        },
        highlights: [
          "Unique focus on applying computer systems to social sciences and digital humanities",
          "Fully funded research assistantships for summer students",
          "Interdisciplinary tracks with Economics and Mathematics"
        ],
        admissionRatio: "18%",
        annualTuition: 48000,
        accreditation: "Regionally Accredited",
        studentReviews: [
          {
            id: "review-7",
            author: "Elijah Prince",
            role: "Alumni",
            rating: 4,
            comment: "Beacon CS taught me how to think deeply about social implications of tech. Landing a role at major NGOs was immediate because of the interdisciplinary focus.",
            metricRatings: { teachingQuality: 5, careerOutcomes: 4 },
            timestamp: "2026-03-24"
          }
        ]
      }
    ]
  }
];
