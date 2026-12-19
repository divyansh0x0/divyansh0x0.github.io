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
        summary: "Two-wheeled balancing robot firmware built from scratch in C++ for the STM32F411CEU6 microcontroller.",
        specs: ["STM32F411CEU6", "200 Hz PID", "32 kHz PWM"],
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
            overview:
                "Firmware and 3D-printed mechanical assembly for a two-wheeled balancing robot built on an STM32F411CEU6 (ARM Cortex-M4F at 96 MHz). Balances on its wheels across flat surfaces; hip actuators are wired for future revisions.",
            keyFacts: [
                { label: "MCU", value: "STM32F411CEU6 (96 MHz)" },
                { label: "Control Loops", value: "200 Hz Inner / 150 Hz Outer" },
                { label: "Sensors", value: "MPU6050, MT6701, AS5600" },
                { label: "Motor Drive", value: "32 kHz Locked Anti-Phase" },
            ],
            architecture:
                "Bare-metal C++ firmware built with CMake and Ninja using custom peripheral drivers, an I2C multiplexer for four magnetic encoders, and dual current sensors.",
            highlights: [
                "200 Hz inner balancing loop blending MPU6050 pitch and rate via a complementary filter",
                "150 Hz outer speed loop using dual MT6701 wheel encoders to offset target pitch",
                "Automatic motor cutoff when body tilt exceeds 20 degrees",
                "32 kHz locked anti-phase PWM on Timer 5",
                "3S battery monitor with buzzer low-charge alert and cooling fan control",
            ],
            stack: ["STM32F411CEU6", "C++", "CMake", "Ninja", "CAD / STL"],
        },
        github: "https://github.com/divyansh0x0/WheeledBipedalV1",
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
                "A simply supported beam simulator that computes and visualizes the shear force diagram, bending moment diagram, shear stress, and bending stress across Rectangular, Circular, and I-Beam cross-sections.",
            keyFacts: [
                { label: "Profiles", value: "Rectangular, Circular, I-Beam" },
                { label: "Load Types", value: "Point, UDL, UVL" },
                { label: "Solver", value: "Simpson's 3/8 Rule" },
                { label: "UI", value: "Flet Canvas API" },
            ],
            architecture:
                "Split into two decoupled modules: a Core physics solver and a Flet frontend for custom canvas rendering.",
            highlights: [
                "Computes shear force, bending moment, and cross-section properties per beam profile",
                "Resolves simply supported reactions from moment equilibrium",
                "Integrates UDL and UVL distributed loads numerically with Simpson's 3/8 rule",
                "Plots bending stress and shear stress across the cross-section at any selected position",
                "Builds cross-platform desktop apps for Windows, Linux, and macOS",
            ],
            stack: ["Python", "Flet", "Custom Canvas API", "uv"],
        },
        github: "https://github.com/divyansh0x0/BS3D-Simulator",
        // demo: "https://divyansh0x0.github.io/...",
    },
    {
        id: "line-follower-256g",
        name: "256g Line Follower",
        category: "robotics",
        status: "completed",
        summary: "256g STM32F411CEU6 line-following robot with a 5-channel DMA IR array, quadrature encoders, and live wireless PID tuning over ESP8266.",
        specs: ["STM32F411CEU6", "256g", "ESP8266 Tuner"],
        details: {
            overview:
                "Modular C++17 / STM32CubeMX firmware for a 256g line-following robot on an STM32F411CEU6 with a TB6612FNG driver, 60:1 motors with 3 PPR quadrature encoders, 5-channel analog IR array, 2S LiHV battery monitor, and live wireless PID tuning over ESP8266.",
            keyFacts: [
                { label: "MCU", value: "STM32F411CEU6 + ESP8266" },
                { label: "Mass", value: "256g" },
                { label: "Control Loops", value: "200 Hz PID / 100 Hz Enc" },
                { label: "Feedback", value: "5-Ch IR DMA + 720 CPR" },
            ],
            architecture:
                "Modular C++17 firmware using circular DMA scans with ADC for the 5 IR channels and battery divider, TIM2 and TIM5 32-bit timers for quadrature encoders, TIM4 20 kHz PWM for the TB6612FNG, and interrupt-driven USART1 ring buffers to the ESP8266 bridge.",
            highlights: [
                "200 Hz PID control loop with anti-windup and low-pass filtered derivative",
                "5-channel IR array with 3 s min/max calibration and runtime line polarity switching",
                "60:1 gearmotors with 3 PPR quadrature encoders",
                "Live wireless tuning of PID gains, speed, filter alpha, and polarity over ESP8266 WiFi",
                "Manual differential bench drive with link timeout safety and 2S LiHV battery alerts",
            ],
            stack: ["STM32F411CEU6", "C++17", "ESP8266", "DMA / ADC", "TB6612FNG"],
        },
        image: "/images/line-follower-256g/preview.webp",
        // video: "/videos/line-follower-256g/demo.webm",
        github: "https://github.com/divyansh0x0/LineFollower",
    },
    {
        id: "mrmech-esp-controller",
        name: "MrMech ESP Controller",
        category: "robotics",
        status: "completed",
        summary: "Android Jetpack Compose controller for ESP8266 and ESP32 robots over WiFi or phone hotspot, with Bluetooth gamepad support and a built-in Arduino firmware generator.",
        specs: ["Kotlin / Compose", "ESP8266 & ESP32", "Bluetooth Gamepad"],
        media: [
            {
                type: "image",
                src: "/images/mrmech-esp-controller/feature.webp",
                alt: "MrMech Remote Controller feature overview",
                label: "Overview",
            },
            {
                type: "image",
                src: "/images/mrmech-esp-controller/home.webp",
                alt: "MrMech Remote Controller landscape control layout",
                label: "Controller",
            },
        ],
        details: {
            overview:
                "Native Android remote controller for ESP-based robots supporting ESP Hotspot and Phone Hotspot TCP modes, Bluetooth gamepads, customizable 3D hardware controls, live telemetry display, and built-in Arduino code generation.",
            keyFacts: [
                { label: "Platform", value: "Android (Jetpack Compose)" },
                { label: "Targets", value: "ESP8266, ESP32, S3, C3" },
                { label: "Connectivity", value: "WiFi, Hotspot, BT Gamepad" },
                { label: "Packet", value: "22-Byte Binary TCP" },
            ],
            architecture:
                "Streams 22-byte binary control packets over TCP and receives live terminal telemetry lines. Generates ready-to-flash Arduino sketches per ESP board with either pin-mapped Car mode or Global Variables mode.",
            highlights: [
                "Supports both ESP Hotspot and Phone Hotspot discovery modes with automatic WiFi connection",
                "Customizable 3D joysticks with Linear, Quadratic, Cubic, Expo, and S-Curve response curves",
                "Dual multi-turn rotary knobs, linear slider, push or toggle auxiliary switches, and emergency stop",
                "Live terminal-style display screen for incoming robot telemetry and status",
                "Built-in Arduino firmware generator with per-board pin filtering for ESP8266, ESP32, ESP32-S3, and ESP32-C3",
                "Bluetooth gamepad support, Material 3 dynamic themes, and 7 languages",
            ],
            stack: ["Kotlin", "Jetpack Compose", "Material 3", "TCP / UDP", "ESP8266 / ESP32", "Bluetooth"],
        },
        // github: "https://github.com/divyansh0x0/...",
    },
    {
        id: "algo",
        name: "Algo — Algorithm Visualizer",
        category: "software",
        date: "2025",
        status: "ongoing",
        summary: "Algorithm visualization environment featuring a compiler for YASL, a custom editor, and an HTML Canvas ECS engine.",
        specs: ["YASL Compiler", "ECS Engine", "HTML Canvas"],
        video: "/videos/algo/demo.webm",
        details: {
            overview:
                "An ongoing algorithm visualization project combining a YASL compiler, a custom text editor, and an ECS simulation engine.",
            keyFacts: [
                { label: "Language", value: "YASL Compiler" },
                { label: "Engine", value: "ECS Simulation" },
                { label: "Renderer", value: "HTML Canvas" },
            ],
            architecture:
                "A compiler prepares YASL programs written in the custom editor for execution inside an ECS simulation engine running on HTML Canvas.",
            highlights: [
                "High-level compiler for YASL",
                "Custom text editor for writing and running YASL scripts",
                "ECS simulation engine supporting array simulation and swap animations",
            ],
            stack: ["TypeScript", "YASL", "ECS", "HTML Canvas"],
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
        summary: "AST-based math expression parser and calculator in Java supporting implicit multiplication, functions, and mixed brackets.",
        specs: ["Java", "AST Parser", "Implicit Mult"],
        video: "/videos/jcalc/demo.mp4",
        details: {
            overview: "An AST-based mathematical expression parser and calculator written in Java.",
            keyFacts: [
                { label: "Language", value: "Java" },
                { label: "Parser", value: "AST-Based" },
                { label: "Year", value: "2024" },
            ],
            highlights: [
                "Supports arithmetic, power, remainder, and factorial operations",
                "Supports trigonometry, logarithms, and rounding functions",
                "Handles implicit multiplication and nested mixed brackets",
                "Includes an interactive console calculator CLI",
            ],
            stack: ["Java", "AST"],
        },
        github: "https://github.com/divyansh0x0/JCalc",
    },
    {
        id: "jphysics-engine",
        name: "JPhysicsEngine",
        category: "software",
        date: "2023",
        status: "completed",
        summary: "2D rigid body physics engine written from scratch in Java (Gradle) with collision handling and a custom GUI.",
        specs: ["Java", "Gradle", "2D Physics"],
        video: "/videos/jphysics-engine/demo.mp4",
        details: {
            overview: "A 2D rigid body physics engine written from scratch in Java using Gradle.",
            keyFacts: [
                { label: "Language", value: "Java" },
                { label: "Build", value: "Gradle" },
                { label: "Year", value: "2023" },
            ],
            highlights: [
                "Built from scratch in Java without external physics libraries",
                "Simulates velocity, gravity, friction, and rigid body collisions",
                "Includes an interactive GUI to spawn and manipulate bodies at runtime",
            ],
            stack: ["Java", "Gradle"],
        },
        github: "https://github.com/divyansh0x0/JPhysicsEngine",
    },
    {
        id: "quartz",
        name: "Quartz",
        category: "software",
        date: "2022",
        status: "completed",
        summary: "Desktop media player written in Java using GStreamer, with a built-in visualizer and album-art dynamic theming.",
        specs: ["Java", "GStreamer", "Visualizer"],
        video: "/videos/quartz/demo.mp4",
        details: {
            overview: "A desktop media player written in Java that uses GStreamer for playback, featuring a customizable visualizer and dynamic UI theming.",
            keyFacts: [
                { label: "Language", value: "Java" },
                { label: "Playback", value: "GStreamer" },
                { label: "Year", value: "2022" },
            ],
            highlights: [
                "Audio playback powered by GStreamer",
                "Built-in audio visualizer with customizable appearance",
                "Customizable accent colors and dynamic theming matched to the playing album art",
            ],
            stack: ["Java", "GStreamer", "Swing"],
        },
        github: "https://github.com/divyansh0x0/quartz",
    },
];
