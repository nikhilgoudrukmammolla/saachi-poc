"use client";

import { useEffect, useState, useRef } from "react";
import Tilt from "react-parallax-tilt";
import { motion, useMotionValue, useTransform } from "framer-motion";
import { TechJsIcon, TechPythonIcon, TechTypescriptIcon, TechReactjsIcon, TechNextjsIcon, TechSveltejsIcon, TechFlutterIcon, TechNodejsIcon, TechFlaskIcon, TechDockerIcon, TechKubernetesIcon, TechGitIcon, TechGithubIcon, TechAzureIcon, TechPostgresqlIcon, TechRedisIcon, TechMongodbIcon, TechMysqlIcon, TechJsonIcon } from 'react-tool-icons';
import {
  Linkedin,
  Mail,
  Phone,
  MapPin,
  ExternalLink,
  Code,
  Brain,
  Zap,
  Award,
  Calendar,
  Github,
  Terminal,
  TerminalIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { TextScramble } from "@/components/ui/text-scramble";
import BlurFade from "@/components/magicui/blur-fade";
import { ProjectCard } from "@/components/page-components/project-card";

const copilot = "/copilot-create-session.mov";
const endpoint_preview = "/endpoint preview.mp4";
const videogen = "/video_gen.webm";
const khorospool = "/khorospool.png";
const smartconx = "/smartconx.png";
const medikloud = "/medikloud.png";

const BLUR_FADE_DELAY = 0.04
export const DATA = {

  projects: [
    {
      title: "Aurora Copilot",
      href: "https://aurora-copilot.happypond-69c9c1e2.eastus.azurecontainerapps.io",
      dates: "",
      active: true,
      description:
        "Built an AI-powered developer assistant that converts FTL codebases to modern React using a Git repo link. Helps end-to-end product delivery by streamlining developer productivity and automating complex migrations.",
      technologies: [
        "Next.js",
        "LangChain",
        "Azure AI",
        "Vercel AI SDK",
        "Storybook",
        "CLI",
      ],
      links: [
        { type: "Website", href: "https://aurora-copilot.happypond-69c9c1e2.eastus.azurecontainerapps.io" /* icon placeholder */ },
      ],
      image: "",
      video: copilot
    },
    {
      title: "Medikloud",
      href:"https://www.medikloud.com/",
      dates: "",
      active: true,
      description:
        "Designed and developed a web app for a healthcare organization, enabling efficient patient management and streamlined workflows.",
      technologies: [
        "React",
        "Node.js",
        "Fast Api",
        "OCRs",
        "Supabase",
        "PostgreSQL",
      ],
      links: [
        { type: "Website", href: "https://app.medikloud.com/" /* icon placeholder */ },
      ],
      image: medikloud,
      video:""
    },
    {
      title: "Community Monitor",
      href: "https://community-monitor.ashysea-cd051f05.eastus.azurecontainerapps.io/",
      dates: "",
      active: true,
      description:
        "Created a web app to monitor community forums, detect spam, and generate AI-based FAQs. Enabled automation of moderation and knowledge curation at scale.",
      technologies: [
        "Next.js",
        "Node.js",
        "BullMQ",
        "Azure OpenAI",
        "Redis",
        "PocketBase",
      ],
      links: [
        { type: "Website", },
        { type: "Source", },
      ],
      image: "",
      video: videogen,
    },
    {
      title: "ARX CLI",
      href: "",
      dates: "",
      active: true,
      description:
        "Engineered a CLI tool to automate repetitive developer tasks like component preview, migrations, setup, and analysis—published for internal usage to improve dev efficiency.",
      technologies: ["Node.js", "NPM"],
      links: [
        { type: "Website", href: "https://magicui.design" /* icon placeholder */ },
        { type: "Source", href: "https://github.com/magicuidesign/magicui" /* icon placeholder */ },
      ],
      image: "",
      video: endpoint_preview,
    },
    {
      title: "Khoros Pool",
      href: "https://khoros-q.ashysea-cd051f05.eastus.azurecontainerapps.io/",
      dates: "",
      active: true,
      description:
        "Developed an internal StackOverflow-like app for organization to manage and retrieve knowledge efficiently and in a gamified way.",
      technologies: ["Next.js", "PocketBase", "Sadcn"],
      links: [
        { type: "Website", href: "https://magicui.design" /* icon placeholder */ },
        { type: "Source", href: "https://github.com/magicuidesign/magicui" /* icon placeholder */ },
      ],
      image: khorospool,
      video: "",
    },
    {
      title: "ARX Teams Bot",
      href: "",
      dates: "",
      active: true,
      description:
        "Built an AI-powered Teams chatbot that delivers contextual responses by integrating data from internal tools, Tavily search API, and AI-generated insights.",
      technologies: ["Azure", "Microsoft Teams SDK"],
      links: [
        { type: "Website", href: "https://magicui.design" /* icon placeholder */ },
        { type: "Source", href: "https://github.com/magicuidesign/magicui" /* icon placeholder */ },
      ],
      image: "",
      video: "khorospool",
    },
    {
      title: "SmartConX",
      href: "",
      dates: "",
      active: true,
      description:
        "Developed a showcase website for the organization, highlighting company projects, solutions, and capabilities. Designed with clean UI, responsive design, and content accessibility to enhance brand presence and client engagement.",
      technologies: ["React", "Azure Container Apps", "Node.js"],
      links: [
        { type: "Website", href: "https://magicui.design" /* icon placeholder */ },
        { type: "Source", href: "https://github.com/magicuidesign/magicui" /* icon placeholder */ },
      ],
      image: smartconx,
      video: "",
    },

    {
      title: "Vaahanaa",
      href: "",
      dates: "",
      active: true,
      description:
        "Designed and developed the supply chain module for a bike service booking app, improving operational flow and enhancing the end-user experience.",
      technologies: ["Flutter"],
      links: [
        { type: "Website", href: "https://magicui.design" /* icon placeholder */ },
        { type: "Source", href: "https://github.com/magicuidesign/magicui" /* icon placeholder */ },
      ],
      image: "",
      video: smartconx,
    },
    {
      title: "Ultimate Webscrapper.AI",
      description:
        "Full-stack AI platform that autonomously crawls websites and makes content accessible through natural language queries",
      technologies: ["Fastify", "Playwright", "LanceDB", "LLMs", "Vector Embeddings"],
      impact: "98% retrieval accuracy",
      type: "AI Platform",
      gradient: "bg-gradient-to-br from-green-400 to-teal-500",
      icon: <Brain className="h-6 w-6" />,
      image: "",
      video: smartconx,
      links: [],
      href: "",
      dates: "",
    },
  ],


} as const;


export default function Portfolio() {
  const [showLanding, setShowLanding] = useState(true)
  const [isLoaded, setIsLoaded] = useState(false)
  const heroRef = useRef<HTMLElement>(null)
  const mouseX = useMotionValue(0)
  const mouseY = useMotionValue(0)
  // subtle transform to move background shapes
  const bgX = useTransform(mouseX, [0, 1200], ["-10%", "10%"])
  const bgY = useTransform(mouseY, [0, 900], ["-8%", "8%"])

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowLanding(false)
      setTimeout(() => setIsLoaded(true), 400)
    }, 2000)

    return () => clearTimeout(timer)
  }, [])

  useEffect(() => {
    if (showLanding) return
    const handleMouse = (e: MouseEvent) => {
      mouseX.set(e.clientX)
      mouseY.set(e.clientY)
    }
    window.addEventListener("mousemove", handleMouse)
    return () => window.removeEventListener("mousemove", handleMouse)
  }, [showLanding, mouseX, mouseY])

  const handleEnterPortfolio = () => {
    setShowLanding(false)
    setTimeout(() => setIsLoaded(true), 350)
  }

  const skills = {
    languages: [
      { name: "JavaScript", level: 95, icon: <TechJsIcon /> },
      { name: "Python", level: 90, icon: <TechPythonIcon /> },
      { name: "TypeScript", level: 92, icon: <TechTypescriptIcon /> },
    ],
    frontend: [
      { name: "React", level: 95, icon: <TechReactjsIcon /> },
      { name: "Next.js", level: 90, icon: <TechNextjsIcon /> },
      { name: "Svelte", level: 85, icon: <TechSveltejsIcon /> },
      { name: "Flutter", level: 80, icon: <TechFlutterIcon /> },
    ],
    backend: [
      { name: "Node.js", level: 92, icon: <TechNodejsIcon /> },
      { name: "Express", level: 88, icon: "🚀" },
      { name: "Fastify", level: 85, icon: "⚡" },
      { name: "Flask", level: 87, icon: <TechFlaskIcon /> },
      { name: "Deno", level: 85, icon: "🦕" },
      { name: "FastAPI", level: 85, icon: "🚀" },
    ],
    ai: [
      { name: "LangChain", level: 90, icon: "🔗" },
      { name: "Vercel AI SDK", level: 88, icon: "🤖" },
      { name: "TensorFlow.js", level: 85, icon: "🧠" },
      { name: "Vector DB", level: 82, icon: "🗄️" },
    ],
    devops: [
      { name: "Docker", level: 90, icon: <TechDockerIcon /> },
      { name: "Azure Container Apps", level: 85, icon: <TechAzureIcon /> },
      { name: "Git", level: 90, icon: <TechGitIcon /> },
      { name: "Github Actions", level: 85, icon: <TechGithubIcon /> },
      { name: "Bull mq", level: 85, icon: "📦" },
    ],
    databases: [
      { name: "SQL", level: 90, icon: <TechMysqlIcon /> },
      { name: "Supabase", level: 80, icon: "🗄️" },
      { name: "Pocket Base", level: 80, icon: "🗄️" },
      { name: "Postgres", level: 90, icon: <TechPostgresqlIcon /> },
      { name: "Redis", level: 85, icon: <TechRedisIcon /> },
      { name: "MongoDB", level: 80, icon: <TechMongodbIcon /> },
      { name: "Lance DB", level: 80, icon: "🗄️" },
      { name: "Drizzle ORM", level: 80, icon: "🗄️" },
    ],
    Other: [
      { name: "Browser Extensions - Plasmo", level: 80, icon: "🌐" },
      { name: "Storybook", level: 80, icon: "📖" },
      { name: "Ladle", level: 80, icon: "📖" },
      { name: "Chalk", level: 80, icon: <TerminalIcon /> },
      { name: "TinyMCE", level: 80, icon: <TechJsonIcon /> },

    ]
  }



  const experience = [
    {
      company: "ITALENT DIGITAL",
      role: "Software Engineer",
      period: "Jun 2024 - Present",
      location: "Hyderabad, India",
      achievements: [
        "Built Aurora-Copilot AI chatbot boosting developer efficiency by 30%",
        `Led the development of AI-powered web applications integrating LangChain, TensorFlow.js, and Vercel AI SDK to 
enable intelligent user interactions and search experiences.`,
        `Built Community Monitor, a platform for analyzing community message spam and generating context-aware, AI-driven FAQs using web crawlers and Azure OpenAI.`,
        `Created Khoros Pool, an internal Stack Overflow-style forum tailored for enterprise collaboration, including a custom 
Teams bot for seamless AI responses based on company development, Khoros documentation, and news.`,
        `Led the development of Arx CLI, an open-source Node.js CLI tool, to streamline developer workflows and reduce setup
friction.`

      ],
      gradient: "bg-gradient-to-br from-slate-700 to-cyan-600",
    },
    {
      company: "Tribn Software Private Limited",
      role: "Software Developer",
      period: "Oct 2023 - May 2024",
      location: "Hyderabad, India",
      achievements: [
        ` Developed supply chain module for Vaahanaa project using Flutter framework.`,
        ` Managed project execution and coordinated with teams for successful delivery.`,
        `Supervised multiple teams, ensuring timely completion of two projects.`,
        ` Created efficient, user-friendly mobile applications for supply chain management system.`,
        `Assisted in planning, designing, coding, debugging, testing, documenting, and maintaining software applications.`

      ],
      gradient: "bg-gradient-to-br from-green-600 to-teal-500",
    },
  ]

  // Motion variants
  const containerVariants = {
    hidden: { opacity: 0, y: 14 },
    show: { opacity: 1, y: 0, transition: { staggerChildren: 0.08, ease: "easeOut" } },
  }
  const itemVariants = {
    hidden: { opacity: 0, y: 8 },
    show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: "easeOut" } },
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#0f1724] to-[#071025] text-white overflow-x-hidden relative">
      {/* Parallax background shapes */}
      <motion.div
        style={{ x: bgX, y: bgY }}
        className="pointer-events-none absolute inset-0 -z-10 opacity-40"
      >
        <div className="absolute left-14 top-32 w-72 h-72 rounded-full bg-gradient-to-tr from-purple-600 to-indigo-500 blur-3xl mix-blend-screen" />
        <div className="absolute right-24 bottom-40 w-96 h-96 rounded-full bg-gradient-to-br from-rose-500 to-orange-400 blur-3xl mix-blend-screen" />
        <div className="absolute left-1/2 top-10 w-56 h-56 rounded-full bg-gradient-to-r from-cyan-400 to-blue-500 blur-2xl mix-blend-screen" />
      </motion.div>

      {/* Landing Splash */}
      {showLanding ? (
        <div
          className="min-h-screen flex items-center justify-center"
          onClick={handleEnterPortfolio}
          role="button"
          aria-label="Enter portfolio"
        >
          <div className="text-center px-6">
            <motion.span
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="block text-left text-lg md:text-xl font-medium text-gray-300 mb-4"
            >
              Hi, I&apos;m
            </motion.span>

            <motion.h1
              initial={{ scale: 0.98, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.6, ease: "easeOut" }}
              className="text-left text-6xl md:text-8xl lg:text-9xl font-extrabold mb-2 leading-tight bg-clip-text text-transparent bg-gradient-to-r from-white via-slate-200 to-slate-400"
            >
             <TextScramble className="" duration={0.8} speed={0.04} >Nikhil</TextScramble> 
            </motion.h1>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.25 }}
              className="text-left text-lg md:text-2xl text-gray-300 max-w-3xl"
            >
              I&apos;m building <span className="text-white ">AI-powered solutions</span> to solve complex problems for developers and businesses.
            </motion.p>
          </div>
        </div>
      ) : null}

      {/* Main content */}
      <main className="relative z-10">
        {/* Hero */}
        <section
          id="hero"
          ref={heroRef}
          className="min-h-screen flex items-center justify-center px-6 pt-20 pb-12"
        >
          <div className="max-w-6xl w-full mx-auto">
            <motion.div
              initial="hidden"
              animate={isLoaded ? "show" : "hidden"}
              // variants={containerVariants}
              className="space-y-6"
            >
              <motion.div
              //  variants={itemVariants}
               >
                <h1 className="text-6xl md:text-7xl lg:text-8xl font-extrabold leading-tight">
                  <TextScramble className="gradient-text text-transparent bg-clip-text">NIKHIL GOUD</TextScramble>
                  <span className="block text-3xl md:text-4xl font-light text-sky-300 mt-2">RUKMAMMOLLA</span>
                </h1>
              </motion.div>

              <motion.div 
              // variants={itemVariants}
              >
                <div className="text-xl md:text-2xl font-mono text-sky-300">
                  Software Engineer • AI Specialist • Full-Stack Developer
                </div>
              </motion.div>

              <motion.div 
              // variants={itemVariants} className="max-w-3xl"
              >
                <p className="text-lg text-slate-300 leading-relaxed">
                  <span className="text-cyan-300 font-semibold">1.8+ years</span> of hands-on experience crafting
                  intelligent, scalable web applications that streamline workflows and <span className="text-amber-300 font-semibold">elevate user experiences</span> through cutting-edge AI tech.
                </p>
              </motion.div>

              <motion.div 
              // variants={itemVariants} className="mt-6 flex items-center gap-4"
              >
                {/* <Button
                  size="lg"
                  className="px-6 py-3 rounded-full bg-gradient-to-r from-cyan-400 to-indigo-500 text-black font-semibold shadow-xl"
                  onClick={() => document.getElementById("projects")?.scrollIntoView({ behavior: "smooth" })}
                >
                  🚀 Explore Projects
                </Button> */}

                {/* <Button
                  variant="outline"
                  size="lg"
                  className="px-6 py-3 rounded-full border border-slate-600 text-slate-200"
                  onClick={() => document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" })}
                >
                  📬 Contact
                </Button> */}
              </motion.div>
            </motion.div>
          </div>
        </section>

        {/* About */}
        <section id="about" className="py-20 px-6">
          <div className="max-w-6xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <h2 className="text-3xl md:text-4xl font-bold mb-12 gradient-text">
                About Me
              </h2>
            </motion.div>

            <div className="grid md:grid-cols-2 gap-12 items-start">
              {/* Left: About text */}
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
              >
                <p className="text-lg text-slate-300 mb-6 leading-relaxed">
                  I&apos;m a passionate Software Engineer specializing in AI-driven
                  solutions and full-stack development. With expertise in modern
                  frameworks like React and Node.js, I create intelligent
                  applications that solve real-world problems.
                </p>
                <p className="text-lg text-slate-300 mb-6 leading-relaxed">
                  My work focuses on the intersection of artificial intelligence
                  and web development, building products that streamline developer
                  workflows and enhance user experiences through innovative
                  technology solutions.
                </p>

                {/* Contact Info */}
                <div className="mt-8 space-y-4">
                  <div className="flex items-center gap-2 text-sm text-slate-300">
                    <MapPin className="h-4 w-4 text-cyan-300" />
                    <span>Hyderabad, India</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-slate-300">
                    <Phone className="h-4 w-4 text-cyan-300" />
                    <span>+91 93900 70122</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-slate-300">
                    <Mail className="h-4 w-4 text-cyan-300" />
                    <span>nikhilgoud2002@gmail.com</span>
                  </div>

                  {/* Socials */}
                  <div className="flex gap-4 mt-6">
                    {[
                      { href: "https://www.linkedin.com/in/nikhilgoudrukmammolla", icon: <Linkedin className="h-5 w-5" /> },
                      { href: "https://sahchi.vercel.app", icon: <ExternalLink className="h-5 w-5" /> },
                      { href: "mailto:nikhilgoud2002@gmail.com", icon: <Mail className="h-5 w-5" /> },
                      { href: "#", icon: <Github className="h-5 w-5" /> },
                    ].map((s, idx) => (
                      <a
                        key={idx}
                        href={s.href}
                        target="_blank"
                        rel="noreferrer"
                        className="p-3 rounded-xl bg-slate-800/30 hover:bg-slate-700/40 transition"
                      >
                        <div className="text-sky-300">{s.icon}</div>
                      </a>
                    ))}
                  </div>
                </div>
              </motion.div>

              {/* Right: Cards */}
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="grid grid-cols-1 sm:grid-cols-2 gap-4"
              >
                {/* Education Timeline (spans 2 columns) */}
                <Tilt
                  tiltMaxAngleX={8}
                  tiltMaxAngleY={8}
                  glareEnable
                  glareMaxOpacity={0.06}
                  className="sm:col-span-2"
                >
                  <Card className="h-full flex flex-col rounded-xl overflow-hidden">
                    <CardContent className="p-6 space-y-8">
                      {/* Header */}
                      <div className="flex items-center gap-3 mb-6">
                        <div className="p-3 bg-indigo-500/20 rounded-lg">
                          <Code className="h-6 w-6 text-indigo-300" />
                        </div>
                        <h3 className="text-lg font-semibold text-white">Education</h3>
                      </div>

                      {/* Horizontal Timeline */}
                      <div className="relative">
                        {/* Line */}
                        <div className="absolute top-2 bottom-3 left-0 right-0 h-0.5 bg-slate-700"></div>

                        <div className="flex justify-between relative">
                          {[
                            {
                              title: "B.Tech in Electronics & Communication",
                              place: "CMR College of Engineering And Technology",
                              score: "CGPA: 8.4",
                              date: "Jan 2023",
                            },
                            {
                              title: "Intermediate in MPC",
                              place: "Sri Gayatri Junior College",
                              score: "94 %",
                              date: "May 2019",
                            },
                            {
                              title: "SSC",
                              place: "Neo Vivekananda High School",
                              score: "CGPA: 9.7",
                              date: "May 2017",
                            },
                          ].map((edu, i) => (
                            <div key={i} className="flex flex-col items-center text-center w-1/3">
                              {/* Dot */}
                              <span className="w-4 h-4 rounded-full bg-indigo-400 border-2 border-slate-900 relative z-10"></span>

                              {/* Content */}
                              <div className="mt-4">
                                <h4 className="font-normal text-indigo-200">{edu.title}</h4>
                                <p className="text-sm font-light inline-flex text-slate-300  ">({edu.place})</p>
                                <p className="text-sm text-slate-400">
                                  {edu.score} • {edu.date}
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </Tilt>


                {/* Card: AI Expertise */}
                <Tilt tiltMaxAngleX={8} tiltMaxAngleY={8} glareEnable glareMaxOpacity={0.06}>
                  <Card className="h-full flex flex-col justify-between rounded-xl overflow-hidden">
                    <CardContent className="p-6">
                      <div className="flex items-center gap-4 mb-3">
                        <div className="p-3 bg-slate-900/40 rounded-lg">
                          <Brain className="h-6 w-6 text-emerald-400" />
                        </div>
                        <div>
                          <h3 className="font-semibold">AI Expertise</h3>
                          <p className="text-sm text-slate-300">LangChain, TensorFlow.js, Vector DB</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </Tilt>

                {/* Card: Cloud & DevOps */}
                <Tilt tiltMaxAngleX={7} tiltMaxAngleY={7} glareEnable glareMaxOpacity={0.04}>
                  <Card className="h-full flex flex-col justify-between rounded-xl overflow-hidden">
                    <CardContent className="p-6">
                      <div className="flex items-center gap-4 mb-3">
                        <div className="p-3 bg-slate-900/40 rounded-lg">
                          <Zap className="h-6 w-6 text-emerald-300" />
                        </div>
                        <div>
                          <h3 className="font-semibold">Cloud & DevOps</h3>
                          <p className="text-sm text-slate-300">Azure, Docker, CI/CD</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </Tilt>
                {/* Card: Full-Stack */}
                <Tilt tiltMaxAngleX={8} tiltMaxAngleY={8} glareEnable glareMaxOpacity={0.06}>
                  <Card className="h-full flex flex-col justify-between rounded-xl overflow-hidden">
                    <CardContent className="p-6">
                      <div className="flex items-center gap-4 mb-3">
                        <div className="p-3 bg-slate-900/40 rounded-lg">
                          <Code className="h-6 w-6 text-indigo-300" />
                        </div>
                        <div>
                          <h3 className="font-semibold">Full-Stack</h3>
                          <p className="text-sm text-slate-300">React, Node.js, Next.js, Python</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </Tilt>
              </motion.div>

            </div>
          </div>
        </section>


        {/* Experience */}
        <section id="experience" className="py-20 px-6 bg-slate-900/20">
          <div className="max-w-6xl mx-auto">
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
              <h2 className="text-3xl md:text-4xl font-bold mb-12 gradient-text">Experience</h2>
            </motion.div>

            <div className="space-y-6">
              {experience.map((exp, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                >
                  <Tilt tiltMaxAngleX={6} tiltMaxAngleY={6} glareEnable={true} glareMaxOpacity={0.03}>
                    <Card className={`${exp.gradient} rounded-xl overflow-hidden border-0`}>
                      <CardHeader>
                        <div className="flex items-center justify-between gap-4">
                          <div>
                            <CardTitle className="text-xl">{exp.role}</CardTitle>
                            <CardDescription className="text-sm font-medium text-sky-100">{exp.company}</CardDescription>
                          </div>
                          <div className="text-right text-sm text-slate-200">
                            <div className="flex items-center gap-2">
                              <Calendar className="h-4 w-4" />
                              <span>{exp.period}</span>
                            </div>
                            <div className="flex items-center gap-2 mt-1">
                              <MapPin className="h-4 w-4" />
                              <span>{exp.location}</span>
                            </div>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <ul className="list-inside space-y-2">
                          {exp.achievements.map((a, i) => (
                            <li key={i} className="text-slate-100 text-sm flex items-start gap-3">
                              <span className="w-2 h-2 bg-sky-400 rounded-full mt-2 flex-shrink-0" />
                              <span>{a}</span>
                            </li>
                          ))}
                        </ul>
                      </CardContent>
                    </Card>
                  </Tilt>
                </motion.div>
              ))}
            </div>
          </div>
        </section>


        {/* Projectsss */}
        <section id="projectss" className="py-20 sm:py-32 bg-white dark:bg-gray-900">
          <div className="mx-auto max-w-7xl px-6 lg:px-8">
            <BlurFade delay={BLUR_FADE_DELAY * 14}>
              <div className="text-center">
                <div className="mb-4 inline-block rounded-full bg-gradient-to-r from-blue-100 to-purple-100 dark:from-blue-900/30 dark:to-purple-900/30 px-4 py-2 text-sm font-medium text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-700">
                  My Projects
                </div>
                <p className="mt-6 text-lg leading-8 text-gray-600 dark:text-gray-300">
                  I've worked on a variety of projects, from web applications to mobile apps. Here are a few of my
                  favorites.
                </p>
              </div>
            </BlurFade>
            <div className="mt-16 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {DATA.projects.map((project, id) => (
                <BlurFade key={project.title} delay={BLUR_FADE_DELAY * 15 + id * 0.1}>
                  <div className="group relative overflow-hidden rounded-2xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 shadow-sm hover:shadow-xl hover:shadow-blue-500/20 dark:hover:shadow-blue-400/20 transition-all duration-300 hover:border-blue-300 dark:hover:border-blue-600 hover:-translate-y-1">
                    <ProjectCard
                      href={project.href}
                      title={project.title}
                      description={project.description}
                      dates={project.dates}
                      tags={project.technologies}
                      image={project.image}
                      video={project.video}
                    />
                  </div>
                </BlurFade>
              ))}
            </div>

          </div>
        </section>

        {/* Skills */}
<section id="skills" className="py-12 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-slate-900/30 to-transparent">
  <div className="max-w-7xl mx-auto">
    {/* Section Header */}
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      viewport={{ once: true }}
      className="text-center mb-10"
    >
      <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 to-blue-500">
        Technical Arsenal
      </h2>
      <p className="mt-2 text-sm sm:text-base text-slate-400 max-w-2xl mx-auto">
        A curated collection of my technical skills and expertise
      </p>
    </motion.div>

    <div className="flex flex-col gap-4">
      {Object.entries(skills).map(([category, skillList], idx) => (
        <motion.div
          key={idx}
          className="grid grid-cols-[160px_1fr] items-start gap-4 p-2 bg-slate-800/20 rounded-xl border border-slate-700/30"
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ delay: idx * 0.1, duration: 0.4 }}
          viewport={{ once: true }}
        >
          {/* Category Column */}
          <div className="flex items-start">
            <h3 className="text-base sm:text-lg font-semibold capitalize text-cyan-400 font-sans">
              {category}
            </h3>
          </div>

          {/* Skills Column */}
          <div className="flex flex-wrap gap-2 sm:gap-3">
            {skillList.map((skill, idxSkill) => (
              <motion.div
                key={idxSkill}
                className="inline-flex items-center gap-1 px-2 py-1 bg-slate-800/40 border border-slate-700/50 rounded-md hover:bg-slate-800/60 transition-all duration-300"
                whileHover={{ scale: 1.03 }}
                initial={{ opacity: 0, y: 5 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: idxSkill * 0.02 }}
                viewport={{ once: true }}
                role="listitem"
                aria-label={`Skill: ${skill.name}`}
              >
                <span className="text-xl sm:text-lg text-cyan-300">{skill.icon}</span>
                <span className="text-xs sm:text-sm font-medium text-slate-200">{skill.name}</span>
              </motion.div>
            ))}
          </div>
        </motion.div>
      ))}
    </div>
  </div>
</section>







        {/* Achievements */}
        <section className="py-16 px-6">
          <div className="max-w-6xl mx-auto">
            <motion.div initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
              <h2 className="text-3xl md:text-4xl font-bold mb-8 gradient-text">Achievements</h2>
            </motion.div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[
                "Star Employee - Tribn Software",
                "TensorFlow Dev Certification",
                "Deep Learning Certification - Aug 2025",
                "Aurora Copilot - 60% migration reduction",
                "National Canvas Competition recognition",
                "State-level Kabaddi Champion",
              ].map((ach, i) => (
                <motion.div key={i} initial={{ opacity: 0, y: 8 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
                  <Tilt tiltMaxAngleX={6} tiltMaxAngleY={6} glareEnable>
                    <Card className="rounded-xl p-0 hover:scale-[1.01] transition">
                      <CardContent className="p-6">
                        <div className="flex items-start gap-4">
                          <div className="p-2 bg-slate-800/30 rounded-lg">
                            <Award className="h-5 w-5 text-amber-400" />
                          </div>
                          <p className="text-sm text-slate-300">{ach}</p>
                        </div>
                      </CardContent>
                    </Card>
                  </Tilt>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      </main>
    </div>
  )
}
