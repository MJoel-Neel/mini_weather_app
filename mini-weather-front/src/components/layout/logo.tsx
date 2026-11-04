import { useIsday } from "@/store/selectors/useWeatherStore.selector";

export function Logo() {
    const isDay = useIsday()
    return <div title="Mini Weather App">
        {
            isDay ?
        <div>
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 300" width="50px" height="50px">
                <defs>
                    <linearGradient id="skyGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                        <stop offset="0%" stopColor="#EFF6FF" />
                        <stop offset="100%" stopColor="#DBEAFE" />
                    </linearGradient>

                    <radialGradient id="sunGrad" cx="40%" cy="40%" r="60%">
                        <stop offset="0%" stopColor="#FEF08A" />
                        <stop offset="40%" stopColor="#FACC15" />
                        <stop offset="100%" stopColor="#F97316" />
                    </radialGradient>

                    <linearGradient id="mtnLeftLight" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#94A3B8" />
                        <stop offset="100%" stopColor="#475569" />
                    </linearGradient>

                    <linearGradient id="mtnLeftDark" x1="0%" y1="0%" x2="0%" y2="100%">
                        <stop offset="0%" stopColor="#64748B" />
                        <stop offset="100%" stopColor="#1E293B" />
                    </linearGradient>

                    <linearGradient id="mtnRightLight" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#CBD5E1" />
                        <stop offset="100%" stopColor="#64748B" />
                    </linearGradient>

                    <linearGradient id="mtnRightDark" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#475569" />
                        <stop offset="100%" stopColor="#0F172A" />
                    </linearGradient>

                    <linearGradient id="groundGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                        <stop offset="0%" stopColor="#22C55E" />
                        <stop offset="100%" stopColor="#14532D" />
                    </linearGradient>
                </defs>

                <g>
                    <circle cx="340" cy="85" r="32" fill="#FDE047" opacity="0.25" />
                    <circle cx="340" cy="85" r="22" fill="url(#sunGrad)" />
                    <path d="M340,48 L340,55 M340,115 L340,122 M303,85 L310,85 M370,85 L377,85" stroke="#F59E0B" strokeWidth="2.5" strokeLinecap="round" />
                </g>


                <g>
                    <polygon points="120,220 200,95 240,220" fill="url(#mtnLeftLight)" />
                    <polygon points="200,95 240,220 200,220" fill="url(#mtnLeftDark)" />
                    <path d="M200,95 L210,140 L200,165 L225,220" stroke="#0F172A" strokeWidth="1.5" fill="none" opacity="0.4" />
                    <path d="M200,95 L212,125 L205,130 L195,115 L188,120 Z" fill="#F8FAFC" />
                </g>

                <g>
                    <polygon points="215,220 290,55 375,220" fill="url(#mtnRightLight)" />
                    <polygon points="290,55 375,220 290,220" fill="url(#mtnRightDark)" />
                    <path d="M290,55 L280,100 L300,140 L285,180 L310,220" stroke="#0F172A" strokeWidth="2" fill="none" opacity="0.5" />
                    <path d="M290,55 L315,110 L305,135 L330,190" stroke="#334155" strokeWidth="1.5" fill="none" opacity="0.4" />
                    <path d="M290,55 L305,85 L298,92 L310,105 L295,100 L282,88 L278,75 Z" fill="#F8FAFC" />
                </g>

                <path d="M 80,220 Q 250,210 420,220 L 410,240 Q 250,250 90,240 Z" fill="url(#groundGrad)" />
                <path d="M 90,235 Q 250,245 410,235 L 415,245 Q 250,255 85,245 Z" fill="#052E16" opacity="0.6" />

                <g stroke="#22C55E" strokeWidth="2" strokeLinecap="round" fill="none">
                    <path d="M100,223 C100,210 95,200 90,195" />
                    <path d="M105,222 C107,208 105,198 102,190" stroke="#4ADE80" />
                    <path d="M110,223 C112,212 118,202 122,196" />
                    <path d="M115,224 C117,215 125,205 130,200" />
                    <path d="M235,220 C235,210 230,200 225,192" />
                    <path d="M240,221 C242,208 245,198 250,190" stroke="#4ADE80" />
                    <path d="M245,220 C247,212 252,204 258,198" />

                    <path d="M370,221 C372,210 378,202 385,195" />
                    <path d="M377,222 C380,208 388,198 395,190" stroke="#4ADE80" />
                    <path d="M385,223 C390,212 398,204 405,198" />
                    <path d="M390,222 C396,215 402,208 410,202" />
                </g>

                <g transform="translate(145, 195)">
                    <line x1="0" y1="27" x2="0" y2="10" stroke="#15803D" strokeWidth="2.5" strokeLinecap="round" />
                    <circle cx="0" cy="5" r="3.5" fill="#FDA4AF" />
                    <circle cx="-4" cy="9" r="3.5" fill="#FDA4AF" />
                    <circle cx="4" cy="9" r="3.5" fill="#FDA4AF" />
                    <circle cx="-2" cy="13" r="3.5" fill="#FDA4AF" />
                    <circle cx="2" cy="13" r="3.5" fill="#FDA4AF" />
                    <circle cx="0" cy="9" r="2.5" fill="#FACC15" />
                </g>

                <g transform="translate(330, 200)">
                    <line x1="0" y1="22" x2="2" y2="5" stroke="#15803D" strokeWidth="2" strokeLinecap="round" />
                    <circle cx="0" cy="0" r="4" fill="#38BDF8" />
                    <circle cx="-4" cy="3" r="3" fill="#3AE8F8" />
                    <circle cx="4" cy="3" r="3" fill="#38BDF8" />
                    <circle cx="0" cy="4" r="2" fill="#FEF08A" />
                </g>

                <g transform="translate(265, 208)">
                    <line x1="0" y1="14" x2="-1" y2="4" stroke="#15803D" strokeWidth="1.5" />
                    <circle cx="-1" cy="2" r="3" fill="#F43F5E" />
                    <circle cx="-1" cy="2" r="1.2" fill="#FFF" />
                </g>
            </svg>
        </div>
        :
        <div>
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 300" width="50px" height="50px">
                <defs>
                    <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
                        <feDropShadow dx="0" dy="2" stdDeviation="2" floodColor="#000" floodOpacity="0.3" />
                    </filter>
                </defs>

                <g filter="url(#shadow)">
                    <path d="M340,65 C365,65 375,95 365,115 C345,115 330,95 340,65 Z" fill="#F8FAFC" />
                    <path d="M345,72 C360,72 368,90 360,105 C348,105 338,90 345,72 Z" fill="#E2E8F0" />
                </g>

                <g filter="url(#shadow)">
                    <polygon points="120,220 200,95 240,220" fill="#475569" />
                    <polygon points="200,95 240,220 200,220" fill="#1E293B" />

                    <polygon points="215,220 290,55 375,220" fill="#334155" />
                    <polygon points="290,55 375,220 290,220" fill="#0F172A" />

                    <path d="M200,95 L212,125 L195,115 Z" fill="#CBD5E1" />
                    <path d="M290,55 L305,85 L278,75 Z" fill="#CBD5E1" />
                </g>

                <path d="M 80,220 Q 250,210 420,220 L 410,240 Q 250,250 90,240 Z" fill="#064E3B" />

                <g stroke="#166534" strokeWidth="2" strokeLinecap="round">
                    <path d="M100,223 C100,210 95,200 90,195" />
                    <path d="M240,221 C242,208 245,198 250,190" />
                    <path d="M380,222 C385,210 390,202 395,195" />
                </g>
            </svg>
        </div>
        }
    </div>

}