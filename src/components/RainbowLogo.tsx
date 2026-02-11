"use client";

export default function RainbowLogo() {
    return (
        <div style={{ width: "60px", height: "40px", position: "relative" }}>
            <svg width="100%" height="100%" viewBox="0 0 100 60" fill="none" xmlns="http://www.w3.org/2000/svg">
                <defs>
                    <style>
                        {`
              @keyframes drawRainbow {
                0% { stroke-dashoffset: 100; opacity: 0.5; }
                50% { stroke-dashoffset: 0; opacity: 1; }
                100% { stroke-dashoffset: 100; opacity: 0.5; }
              }
              .rainbow-arc {
                stroke-linecap: round;
                stroke-dasharray: 100;
                stroke-dashoffset: 100;
                animation: drawRainbow 3s ease-in-out infinite;
                fill: none;
                stroke-width: 4;
              }
            `}
                    </style>
                </defs>

                {/* Rainbow Arcs - reversed order for layering if needed, but stroke is clean */}
                <path className="rainbow-arc" d="M20 40 A30 30 0 0 1 80 40" stroke="#ef4444" style={{ animationDelay: "0s" }} /> {/* Red */}
                <path className="rainbow-arc" d="M24 40 A26 26 0 0 1 76 40" stroke="#f97316" style={{ animationDelay: "0.1s" }} /> {/* Orange */}
                <path className="rainbow-arc" d="M28 40 A22 22 0 0 1 72 40" stroke="#eab308" style={{ animationDelay: "0.2s" }} /> {/* Yellow */}
                <path className="rainbow-arc" d="M32 40 A18 18 0 0 1 68 40" stroke="#22c55e" style={{ animationDelay: "0.3s" }} /> {/* Green */}
                <path className="rainbow-arc" d="M36 40 A14 14 0 0 1 64 40" stroke="#3b82f6" style={{ animationDelay: "0.4s" }} /> {/* Blue */}
                <path className="rainbow-arc" d="M40 40 A10 10 0 0 1 60 40" stroke="#a855f7" style={{ animationDelay: "0.5s" }} /> {/* Purple */}

                {/* Left Cloud */}
                <circle cx="20" cy="45" r="12" fill="white" />
                <circle cx="30" cy="45" r="10" fill="white" />
                <circle cx="25" cy="40" r="10" fill="white" />

                {/* Right Cloud */}
                <circle cx="80" cy="45" r="12" fill="white" />
                <circle cx="70" cy="45" r="10" fill="white" />
                <circle cx="75" cy="40" r="10" fill="white" />
            </svg>
        </div>
    );
}
