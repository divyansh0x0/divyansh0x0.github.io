export type ProjectCategory = "robotics" | "mechanical" | "software";

export interface ProjectItem {
    id: string;
    name: string;
    category: ProjectCategory;
    date?: string;
    status?: "ongoing" | "completed";
    summary: string;
    specs: string[];
    /** Place images in public/images/ and set e.g. "/images/biped.jpg" */
    image?: string;
    /** Place videos in public/videos/ and set e.g. "/videos/biped.mp4" */
    video?: string;
    github?: string;
    demo?: string;
}

export interface InternshipItem {
    id: string;
    company: string;
    role: string;
    project: string;
    period?: string;
    summary: string;
    highlights: string[];
    /** Place certificates in public/certificates/ and set e.g. "/certificates/fertobot.pdf" */
    certificate?: string;
}

export const profile = {
    name: "Divyansh Singh",
    tagline: "Mechanical Engineering · Robotics · Software",
    summary: "I build robots, mechanical designs, and software from the ground up.",
    github: "https://github.com/divyansh0x0",
    linkedin: "https://www.linkedin.com/in/divyaanssshhhh",
    // email: "mailto:you@example.com",
};

export const heroModel = {
    /** Place your binary/ASCII STL in public/models/ and set the path below */
    stlUrl: "/models/wheeled-biped.stl",
    /** Use "z" if exported Z-up from CAD (SolidWorks/Fusion/Onshape), or "y" if Y-up */
    upAxis: "z" as "z" | "y",
};

export const internships: InternshipItem[] = [
    {
        id: "fertobot",
        company: "Fertobot",
        role: "CAD & R&D Intern",
        project: "Fertobot CAD Redesign",
        period: "", // e.g. "Summer 2026"
        summary: "Worked on the mechanical CAD redesign and R&D for Fertobot.",
        highlights: [
            "Redesigned mechanical assemblies and parts in CAD",
            "Supported R&D iterations and hardware improvements",
        ],
        certificate: "", // e.g. "/certificates/fertobot.pdf"
    },
    {
        id: "dotasara-agrotech",
        company: "Dotasara Agrotech",
        role: "CAD & R&D Intern",
        project: "Soil Spectrometer Redesign",
        period: "", // e.g. "2026"
        summary: "Worked on the CAD redesign and R&D of a soil spectrometer.",
        highlights: [
            "Redesigned the soil spectrometer housing and mechanical layout",
            "Worked on R&D prototyping and design refinement",
        ],
        certificate: "", // e.g. "/certificates/dotasara-agrotech.pdf"
    },
];

export const projects: ProjectItem[] = [
    {
        id: "wheeled-biped",
        name: "Wheeled Biped",
        category: "robotics",
        status: "ongoing",
        summary: "A wheeled biped robot running on an STM32F411 microcontroller.",
        specs: ["STM32F411", "Wheeled Biped", "Embedded Control"],
        // image: "/images/wheeled-biped.jpg",
        // video: "/videos/wheeled-biped.mp4",
        // github: "https://github.com/divyansh0x0/...",
    },
    {
        id: "line-follower-256g",
        name: "256g Line Follower",
        category: "robotics",
        status: "completed",
        summary: "A lightweight 256g line follower robot built on an STM32F411.",
        specs: ["STM32F411", "256g Mass", "Line Follower"],
        // image: "/images/line-follower.jpg",
        // video: "/videos/line-follower.mp4",
        // github: "https://github.com/divyansh0x0/...",
    },
    {
        id: "mrmech-esp-controller",
        name: "MrMech ESP Controller",
        category: "robotics",
        status: "completed",
        summary: "Hotspot and WiFi ESP remote controller with Bluetooth gamepad support.",
        specs: ["ESP", "WiFi / Hotspot", "Bluetooth Gamepad"],
        // image: "/images/mrmech-esp.jpg",
        // video: "/videos/mrmech-esp.mp4",
        // github: "https://github.com/divyansh0x0/...",
    },
    {
        id: "beam-deflection-1d",
        name: "1D Beam Deflection Software",
        category: "mechanical",
        status: "completed",
        summary: "Software tool to compute and plot 1D beam deflection under loads.",
        specs: ["1D Beam Analysis", "Mechanical", "Solver"],
        // image: "/images/beam-deflection.png",
        // github: "https://github.com/divyansh0x0/...",
        // demo: "https://divyansh0x0.github.io/...",
    },
    {
        id: "algo",
        name: "Algo — Algorithm Visualizer",
        category: "software",
        date: "2025",
        status: "ongoing",
        summary: "Browser-based algorithm visualizer powered by YASL, a custom scripting language with its own lexer, parser, and interpreter.",
        specs: ["Custom Language", "Canvas Renderer", "Client-Side"],
        video: "/videos/algo.webm",
        github: "https://github.com/divyansh0x0/algo",
        demo: "https://divyansh0x0.github.io/algo",
    },
    {
        id: "jcalc",
        name: "JCalc",
        category: "software",
        date: "2024",
        status: "completed",
        summary: "Java math expression parser and evaluator supporting operator precedence, implicit multiplication, and nested brackets.",
        specs: ["Java", "Expression Parser", "Evaluator"],
        video: "/videos/jcalc.mp4",
        github: "https://github.com/divyansh0x0/JCalc",
    },
    {
        id: "jphysics-engine",
        name: "JPhysicsEngine",
        category: "software",
        date: "2023",
        status: "completed",
        summary: "2D rigid body physics engine written from scratch in Java with collision handling and a custom GUI.",
        specs: ["Java", "2D Rigid Body", "Collision Detection"],
        video: "/videos/physics_engine.mp4",
        github: "https://github.com/divyansh0x0/JPhysicsEngine",
    },
    {
        id: "quartz",
        name: "Quartz",
        category: "software",
        date: "2022",
        status: "completed",
        summary: "Desktop music player in Java using GStreamer and Swing, with UI colors generated from album art.",
        specs: ["Java", "GStreamer", "Swing UI"],
        video: "/videos/quartz.mp4",
        github: "https://github.com/divyansh0x0/quartz",
    },
];
