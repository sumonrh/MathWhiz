import type { SVGProps } from 'react';

export const AdditionIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="M5 12h14" />
    <path d="M12 5v14" />
  </svg>
);

export const SubtractionIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="M5 12h14" />
  </svg>
);

export const MultiplicationIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="M18 6 6 18" />
    <path d="m6 6 12 12" />
  </svg>
);

export const DivisionIcon = (props: SVGProps<SVGSVGElement>) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
        <line x1="5" y1="12" x2="19" y2="12" />
        <circle cx="12" cy="6" r="1.5" fill='currentColor' />
        <circle cx="12" cy="18" r="1.5" fill='currentColor' />
    </svg>
);

export const SoccerBallIcon = (props: SVGProps<SVGSVGElement>) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" {...props}>
        <circle cx="12" cy="12" r="10" fill="white" stroke="black" />
        <path d="M12 2 L12 5" stroke="black" />
        <path d="M12 22 L12 19" stroke="black" />
        <path d="M22 12 L19 12" stroke="black" />
        <path d="M2 12 L5 12" stroke="black" />
        <path d="M19.07 4.93 L17 7" stroke="black" />
        <path d="M4.93 19.07 L7 17" stroke="black" />
        <path d="M19.07 19.07 L17 17" stroke="black" />
        <path d="M4.93 4.93 L7 7" stroke="black" />
        <polygon points="12,12 10.5,15.5 13.5,15.5" fill="black" />
        <polygon points="7,7 5.5,10.5 8.5,10.5" fill="black" />
        <polygon points="17,7 15.5,10.5 18.5,10.5" fill="black" />
        <polygon points="7,17 5.5,13.5 8.5,13.5" fill="black" />
        <polygon points="17,17 15.5,13.5 18.5,13.5" fill="black" />
    </svg>
);


export const SoccerGoalIcon = (props: SVGProps<SVGSVGElement>) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 100" {...props}>
        <g stroke="hsl(var(--foreground))" strokeWidth="4">
            <path d="M 10 90 L 10 10 L 190 10 L 190 90" fill="none" />
        </g>
        <g stroke="hsl(var(--border))" strokeWidth="2">
            <line x1="10" y1="30" x2="190" y2="30" />
            <line x1="10" y1="50" x2="190" y2="50" />
            <line x1="10" y1="70" x2="190" y2="70" />
            <line x1="30" y1="10" x2="30" y2="90" />
            <line x1="50" y1="10" x2="50" y2="90" />
            <line x1="70" y1="10" x2="70" y2="90" />
            <line x1="90" y1="10" x2="90" y2="90" />
            <line x1="110" y1="10" x2="110" y2="90" />
            <line x1="130" y1="10" x2="130" y2="90" />
            <line x1="150" y1="10" x2="150" y2="90" />
            <line x1="170" y1="10" x2="170" y2="90" />
        </g>
    </svg>
);

export const SunIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <circle cx="12" cy="12" r="4" fill="currentColor" />
    <path d="M12 2v2" />
    <path d="M12 20v2" />
    <path d="m4.93 4.93 1.41 1.41" />
    <path d="m17.66 17.66 1.41 1.41" />
    <path d="M2 12h2" />
    <path d="M20 12h2" />
    <path d="m6.34 17.66-1.41 1.41" />
    <path d="m19.07 4.93-1.41 1.41" />
  </svg>
);
