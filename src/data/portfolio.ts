export type ProjectCategory = "robotics" | "mechanical" | "software";

export type ProjectMediaSlide =
    | {
          type: "model";
          url: string;
          upAxis?: "z" | "y";
          viewIndex?: number;
          label?: string;
      }
    | {
          type: "image";
          src: string;
          alt?: string;
          label?: string;
      }
    | {
          type: "video";
          src: string;
          poster?: string;
          label?: string;
      };

export interface ProjectKeyFact {
    label: string;
    value: string;
}

export interface ProjectDetails {
    /** Direct 1-2 sentence overview shown at top of the popup */
    overview?: string;
    /** Key 2-4 word facts shown as compact tiles (e.g. MCU, Framework, Mass) */
    keyFacts?: ProjectKeyFact[];
    /** Short summary of system architecture or mechanical/software layout */
    architecture?: string;
    /** Crisp bullet points of features, physics, hardware, or results */
    highlights?: string[];
    /** Tools, languages, MCUs, or libraries used */
    stack?: string[];
}

export interface ProjectItem {
    id: string;
    name: string;
    category: ProjectCategory;
    date?: string;
    status?: "ongoing" | "completed";
    summary: string;
    specs: string[];
    details?: ProjectDetails;
    /** Multiple slides render as a carousel inside the project card */
    media?: ProjectMediaSlide[];
    /** Shorthand for a single image in public/images/<project-id>/ */
    image?: string;
    /** Shorthand for a single video in public/videos/<project-id>/ */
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
    email: "divyansh.fx@gmail.com",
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
        media: [
            {
                type: "video",
                src: "/videos/wheeled-biped/balancing.webm",
                poster: "/images/wheeled-biped/balancing-thumb.webp",
                label: "Balancing",
            },
            {
                type: "image",
                src: "/images/wheeled-biped/hardware.webp",
                alt: "Wheeled Biped hardware view",
                label: "Hardware",
            },
            { type: "model", url: "/models/wheeled-biped.stl", upAxis: "z", viewIndex: 0, label: "CAD · Iso" },
            { type: "model", url: "/models/wheeled-biped.stl", upAxis: "z", viewIndex: 1, label: "CAD · Front" },
            { type: "model", url: "/models/wheeled-biped.stl", upAxis: "z", viewIndex: 2, label: "CAD · Side" },
            { type: "model", url: "/models/wheeled-biped.stl", upAxis: "z", viewIndex: 3, label: "CAD · Top 3/4" },
        ],
        details: {
            overview: "A self-balancing wheeled biped robot built around an STM32F411 microcontroller.",
            keyFacts: [
                { label: "Controller", value: "STM32F411" },
                { label: "Type", value: "Wheeled Biped" },
                { label: "Status", value: "Ongoing" },
                // { label: "IMU", value: "Add sensor" },
            ],
            // architecture: "Describe mechanical linkage, drive motors, IMU, and control loop.",
            highlights: [
                "Custom CAD chassis and leg linkage designed from scratch",
                "Real-time balancing control running on STM32F411",
                // "Add control rate, motor specs, or battery details",
            ],
            stack: ["STM32F411", "CAD", "C / C++"],
        },
        // github: "https://github.com/divyansh0x0/...",
    },
    {
        id: "bs3d-simulator",
        name: "BS3D-Simulator",
        category: "mechanical",
        status: "completed",
        summary: "Simply supported 1D beam simulator computing SFD, BMD, bending stress, and shear stress across Rectangular, Circular, and I-Beam profiles.",
        specs: ["Python", "Flet", "SFD / BMD", "Stress Analysis"],
        media: [
            {
                type: "image",
                src: "/images/bs3d-simulator/point-load.webp",
                alt: "BS3D-Simulator point load SFD, BMD, and stress distributions",
                label: "Point Load",
            },
            {
                type: "image",
                src: "/images/bs3d-simulator/combined-loads.webp",
                alt: "BS3D-Simulator combined point, UDL, and UVL loads",
                label: "Combined Loads",
            },
        ],
        details: {
            overview:
                "A simply supported beam simulator that computes and visualizes the Shear Force Diagram (SFD), Bending Moment Diagram (BMD), shear stress distribution, and bending stress distribution across Rectangular, Circular, and I-Beam cross-sections.",
            keyFacts: [
                { label: "Profiles", value: "Rectangular, Circular, I-Beam" },
                { label: "Load Types", value: "Point, UDL, UVL" },
                { label: "Solver", value: "Simpson's 3/8 Rule" },
                { label: "UI", value: "Flet Canvas API" },
            ],
            architecture:
                "Split into two decoupled modules: Core (Beam, RectangularBeam, CircularBeam, IBeam physics solver) and Frontend (Flet StateManager yielding point pairs for custom canvas rendering).",
            highlights: [
                "Implements second moment of area (I) and first moment of area (Q) per beam profile",
                "Computes shear force (V) and bending moment (M) across the full span",
                "Resolves simply supported reactions from moment equilibrium",
                "Integrates UDL and UVL distributed loads numerically with Simpson's 3/8 rule",
                "Plots bending stress (σ = My/I) and shear stress (τ = VQ/Ib) across the cross-section at any selected x",
                "Builds cross-platform desktop apps via Flet / Flutter (Windows, Linux, macOS)",
            ],
            stack: ["Python", "Flet", "Custom Canvas API", "uv"],
        },
        // github: "https://github.com/divyansh0x0/...",
        // demo: "https://divyansh0x0.github.io/...",
    },
    {
        id: "line-follower-256g",
        name: "256g Line Follower",
        category: "robotics",
        status: "completed",
        summary: "A lightweight 256g line follower robot built on an STM32F411.",
        specs: ["STM32F411", "256g Mass", "Line Follower"],
        details: {
            overview: "A lightweight 256g line follower robot powered by an STM32F411 microcontroller.",
            keyFacts: [
                { label: "Controller", value: "STM32F411" },
                { label: "Mass", value: "256g" },
                // { label: "Sensors", value: "Add IR array" },
                // { label: "Motors", value: "Add motor spec" },
            ],
            // architecture: "Describe chassis, sensor array, motor driver, and PID loop.",
            highlights: [
                "Lightweight 256g hardware build",
                "Line tracking and motor control running on STM32F411",
                // "Add PID tuning, top speed, or competition results",
            ],
            stack: ["STM32F411", "Embedded C"],
        },
        // image: "/images/line-follower-256g/preview.webp",
        // video: "/videos/line-follower-256g/demo.webm",
        // github: "https://github.com/divyansh0x0/...",
    },
    {
        id: "mrmech-esp-controller",
        name: "MrMech ESP Controller",
        category: "robotics",
        status: "completed",
        summary: "Hotspot and WiFi ESP remote controller with Bluetooth gamepad support.",
        specs: ["ESP", "WiFi / Hotspot", "Bluetooth Gamepad"],
        details: {
            overview: "A remote controller for ESP-based robots supporting both WiFi/Hotspot control and Bluetooth gamepads.",
            keyFacts: [
                { label: "Target", value: "ESP" },
                { label: "Control", value: "WiFi Hotspot + BT Gamepad" },
                // { label: "Protocol", value: "WebSocket / UDP" },
            ],
            // architecture: "Describe ESP firmware, web UI / hotspot AP, and Bluetooth gamepad mapping.",
            highlights: [
                "Operates over local WiFi or direct ESP hotspot",
                "Supports Bluetooth gamepad input for robot driving",
                // "Add telemetry, latency, or supported boards",
            ],
            stack: ["ESP", "WiFi", "Bluetooth"],
        },
        // image: "/images/mrmech-esp-controller/preview.webp",
        // video: "/videos/mrmech-esp-controller/demo.webm",
        // github: "https://github.com/divyansh0x0/...",
    },
    {
        id: "algo",
        name: "Algo — Algorithm Visualizer",
        category: "software",
        date: "2025",
        status: "ongoing",
        summary: "Browser-based algorithm visualizer powered by YASL, a custom scripting language with its own lexer, parser, and interpreter.",
        specs: ["Custom Language", "Canvas Renderer", "Client-Side"],
        video: "/videos/algo/demo.webm",
        details: {
            overview: "A client-side algorithm visualization tool built around YASL, a custom scripting language made for step-by-step algorithm execution.",
            keyFacts: [
                { label: "Language", value: "YASL (Custom)" },
                { label: "Renderer", value: "HTML Canvas" },
                { label: "Runtime", value: "Client-Side" },
            ],
            architecture: "Custom lexer, parser, and step-through runtime interpreter paired with an HTML Canvas renderer and browser code editor.",
            highlights: [
                "Embedded browser code editor with syntax support for YASL",
                "Step-through execution mode to pause and inspect state",
                "Smooth frame-by-frame array and graph visualizations",
            ],
            stack: ["TypeScript", "HTML Canvas", "Custom Interpreter"],
        },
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
        video: "/videos/jcalc/demo.mp4",
        details: {
            overview: "A mathematical expression parser and step-by-step evaluator written in Java.",
            keyFacts: [
                { label: "Language", value: "Java" },
                { label: "Parser", value: "Recursive Descent" },
                { label: "Year", value: "2024" },
            ],
            highlights: [
                "Handles operator precedence and nested brackets cleanly",
                "Supports implicit multiplication such as 2(3+4)",
                "Supports trigonometry, logarithms, and standard math functions",
            ],
            stack: ["Java"],
        },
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
        video: "/videos/jphysics-engine/demo.mp4",
        details: {
            overview: "A 2D rigid body physics simulation engine built from scratch in Java without external physics libraries.",
            keyFacts: [
                { label: "Language", value: "Java" },
                { label: "Simulation", value: "2D Rigid Body" },
                { label: "Year", value: "2023" },
            ],
            highlights: [
                "Simulates velocity, gravity, and friction in real time",
                "Collision detection and response across geometric primitives",
                "Custom GUI for spawning and manipulating objects at runtime",
            ],
            stack: ["Java"],
        },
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
        video: "/videos/quartz/demo.mp4",
        details: {
            overview: "A desktop audio player in Java using GStreamer for playback and a custom borderless Swing interface.",
            keyFacts: [
                { label: "Language", value: "Java" },
                { label: "Audio", value: "GStreamer" },
                { label: "Year", value: "2022" },
            ],
            highlights: [
                "Extracts dominant colors from album art to retheme the UI dynamically",
                "Built-in audio visualizer with customizable rendering",
                "Local library indexing and playback state persistence",
            ],
            stack: ["Java", "GStreamer", "Swing"],
        },
        github: "https://github.com/divyansh0x0/quartz",
    },
];
