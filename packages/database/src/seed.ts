import { PrismaClient, UserRole, JobStatus, JobType, ExperienceLevel, WorkMode } from "../generated/client/index.js";
import * as bcrypt from "bcryptjs";
import * as crypto from "crypto";

const prisma = new PrismaClient();

function hashPassword(password: string): string {
  return bcrypt.hashSync(password, 10);
}

function slugify(text: string): string {
  return (
    text
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "") +
    "-" +
    crypto.randomBytes(4).toString("hex")
  );
}

async function main() {
  console.log("Seeding database...");

  // Clean existing data
  await prisma.application.deleteMany();
  await prisma.job.deleteMany();
  await prisma.user.deleteMany();

  // Create employer
  const employer = await prisma.user.create({
    data: {
      email: "employer@jobboard.com",
      passwordHash: hashPassword("password123"),
      firstName: "Jane",
      lastName: "Smith",
      role: UserRole.EMPLOYER,
      company: "TechCorp Inc.",
      location: "San Francisco, CA",
      bio: "Leading technology company focused on building innovative solutions.",
    },
  });

  // Create candidate
  const candidate = await prisma.user.create({
    data: {
      email: "candidate@jobboard.com",
      passwordHash: hashPassword("password123"),
      firstName: "John",
      lastName: "Doe",
      role: UserRole.CANDIDATE,
      location: "New York, NY",
      bio: "Full-stack developer with 5 years of experience.",
      resumeUrl: "https://example.com/resume.pdf",
    },
  });

  // Create jobs
  const jobs = await Promise.all([
    prisma.job.create({
      data: {
        title: "Senior React Developer",
        slug: slugify("Senior React Developer"),
        description:
          "We are looking for a Senior React Developer to join our frontend team. You will be responsible for building and maintaining our web applications using React, TypeScript, and modern frontend technologies.",
        requirements:
          "- 5+ years of experience with React\n- Strong TypeScript skills\n- Experience with state management (Redux, Zustand)\n- Familiarity with testing frameworks\n- Excellent communication skills",
        status: JobStatus.PUBLISHED,
        type: JobType.FULL_TIME,
        experienceLevel: ExperienceLevel.SENIOR,
        workMode: WorkMode.HYBRID,
        location: "San Francisco, CA",
        salaryMin: 150000,
        salaryMax: 200000,
        skills: ["React", "TypeScript", "Redux", "Node.js", "GraphQL"],
        benefits: ["Health insurance", "401k matching", "Remote work", "Stock options"],
        applicationDeadline: new Date("2026-06-30"),
        employerId: employer.id,
      },
    }),
    prisma.job.create({
      data: {
        title: "Backend Engineer",
        slug: slugify("Backend Engineer"),
        description:
          "Join our backend team to design and implement scalable APIs and microservices. You will work with Node.js, PostgreSQL, and cloud infrastructure.",
        requirements:
          "- 3+ years backend development experience\n- Proficiency in Node.js/TypeScript\n- Database design and optimization\n- RESTful API design\n- Cloud services (AWS/GCP)",
        status: JobStatus.PUBLISHED,
        type: JobType.FULL_TIME,
        experienceLevel: ExperienceLevel.MID,
        workMode: WorkMode.REMOTE,
        location: "Remote",
        salaryMin: 120000,
        salaryMax: 160000,
        skills: ["Node.js", "TypeScript", "PostgreSQL", "AWS", "Docker"],
        benefits: ["Health insurance", "Unlimited PTO", "Home office stipend"],
        applicationDeadline: new Date("2026-07-15"),
        employerId: employer.id,
      },
    }),
    prisma.job.create({
      data: {
        title: "DevOps Engineer",
        slug: slugify("DevOps Engineer"),
        description:
          "We need a DevOps Engineer to manage our CI/CD pipelines, cloud infrastructure, and deployment processes. Help us scale our platform reliably.",
        requirements:
          "- 4+ years DevOps experience\n- Kubernetes and Docker expertise\n- CI/CD pipeline design\n- Infrastructure as Code (Terraform)\n- Monitoring and alerting systems",
        status: JobStatus.PUBLISHED,
        type: JobType.CONTRACT,
        experienceLevel: ExperienceLevel.SENIOR,
        workMode: WorkMode.REMOTE,
        location: "Remote",
        salaryMin: 140000,
        salaryMax: 180000,
        skills: ["Kubernetes", "Docker", "Terraform", "AWS", "CI/CD"],
        benefits: ["Flexible hours", "Conference budget"],
        employerId: employer.id,
      },
    }),
    prisma.job.create({
      data: {
        title: "Junior Frontend Developer",
        slug: slugify("Junior Frontend Developer"),
        description:
          "Great opportunity for a junior developer to grow with our team. You will work on exciting web projects and learn from experienced mentors.",
        requirements:
          "- 1+ year of web development\n- HTML, CSS, JavaScript fundamentals\n- React basics\n- Eager to learn\n- Team player",
        status: JobStatus.PUBLISHED,
        type: JobType.FULL_TIME,
        experienceLevel: ExperienceLevel.ENTRY,
        workMode: WorkMode.ONSITE,
        location: "San Francisco, CA",
        salaryMin: 70000,
        salaryMax: 90000,
        skills: ["HTML", "CSS", "JavaScript", "React"],
        benefits: ["Health insurance", "Mentorship program", "Learning budget"],
        applicationDeadline: new Date("2026-08-01"),
        employerId: employer.id,
      },
    }),
    prisma.job.create({
      data: {
        title: "Product Design Intern",
        slug: slugify("Product Design Intern"),
        description:
          "Summer internship for aspiring product designers. Work on real projects and build your portfolio with guidance from our design team.",
        status: JobStatus.DRAFT,
        type: JobType.INTERNSHIP,
        experienceLevel: ExperienceLevel.ENTRY,
        workMode: WorkMode.HYBRID,
        location: "San Francisco, CA",
        salaryMin: 30000,
        salaryMax: 40000,
        skills: ["Figma", "UI/UX", "Prototyping"],
        benefits: ["Mentorship", "Lunch provided"],
        employerId: employer.id,
      },
    }),
  ]);

  // Create an application
  await prisma.application.create({
    data: {
      jobId: jobs[0].id,
      candidateId: candidate.id,
      coverLetter:
        "I am very excited about this Senior React Developer position. With 5 years of experience building React applications, I believe I would be a great fit for your team.",
      resumeUrl: "https://example.com/resume.pdf",
    },
  });

  console.log("Seed complete!");
  console.log(`  Employer: employer@jobboard.com / password123`);
  console.log(`  Candidate: candidate@jobboard.com / password123`);
  console.log(`  Jobs created: ${jobs.length}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
