// TikZ Mechanics Presets — simplified for QuickLaTeX compatibility
export const PRESETS = [
  {
    id: 'fbd',
    label: 'Free Body Diagram',
    icon: '⬡',
    code: `% Free Body Diagram — Block on inclined plane
\\def\\ang{30}
\\tikzset{>=latex}

% Inclined plane
\\fill[gray!15] (0,0) -- (5,0) -- (5,{5*tan(\\ang)}) -- cycle;
\\draw[thick] (0,0) -- (5,0) -- (5,{5*tan(\\ang)}) -- cycle;

% Block on slope
\\begin{scope}[shift={(3,{3*tan(\\ang)})},rotate=\\ang]
  \\fill[blue!30,draw=blue!80,thick] (-0.4,-0.4) rectangle (0.4,0.4);
  \\node[font=\\small\\bfseries,blue!80] at (0,0) {$m$};
\\end{scope}

% Weight arrow
\\draw[->,thick,red!80,line width=1.2pt] (3,{3*tan(\\ang)}) -- 
  (3,{3*tan(\\ang)-1.5}) node[right,font=\\small]{$W=mg$};

% Normal force arrow
\\draw[->,thick,green!60!black,line width=1.2pt] (3,{3*tan(\\ang)}) -- 
  ({3-1.3*sin(\\ang)},{3*tan(\\ang)+1.3*cos(\\ang)}) 
  node[left,font=\\small]{$N$};

% Friction arrow
\\draw[->,thick,orange!90,line width=1.2pt] (3,{3*tan(\\ang)}) -- 
  ({3-0.9*cos(\\ang)},{3*tan(\\ang)-0.9*sin(\\ang)}) 
  node[below,font=\\small]{$f$};

% Tension arrow
\\draw[->,thick,violet,line width=1.2pt] (3,{3*tan(\\ang)}) -- 
  ({3+1.2*cos(\\ang)},{3*tan(\\ang)+1.2*sin(\\ang)}) 
  node[right,font=\\small]{$T$};

% Angle arc and label
\\draw[gray] (1,0) arc (0:\\ang:1);
\\node[gray,font=\\small] at ({1.3*cos(\\ang/2)},{0.5*sin(\\ang/2)}) {$\\theta$};`,
  },
  {
    id: 'pendulum',
    label: 'Simple Pendulum',
    icon: '◎',
    code: `% Simple Pendulum
\\tikzset{>=latex}
\\def\\angle{35}
\\def\\len{3.5}

% Ceiling/pivot support
\\fill[gray!40] (-1,0.3) rectangle (1,0.5);
\\draw[thick] (-1,0.3) -- (1,0.3);

% Pivot dot
\\fill[gray!70] (0,0.3) circle (0.08);

% String
\\draw[thick] (0,0.3) -- ({\\len*sin(\\angle)},{0.3-\\len*cos(\\angle)});

% Bob
\\fill[blue!60,draw=blue!90,thick] 
  ({\\len*sin(\\angle)},{0.3-\\len*cos(\\angle)}) circle (0.25);
\\node[white,font=\\small\\bfseries] at 
  ({\\len*sin(\\angle)},{0.3-\\len*cos(\\angle)}) {$m$};

% Vertical reference (dashed)
\\draw[dashed,gray!60] (0,0.3) -- (0,{0.3-\\len-0.5});

% Angle arc
\\draw[->,gray,thin] (0,{0.3-1.2}) arc (-90:{-90+\\angle}:1.2);
\\node[gray,font=\\small] at ({0.6*sin(\\angle/2)},{0.3-1.0}) {$\\theta$};

% Weight force
\\draw[->,thick,red,line width=1.2pt] 
  ({\\len*sin(\\angle)},{0.3-\\len*cos(\\angle)}) -- 
  ({\\len*sin(\\angle)},{0.3-\\len*cos(\\angle)-1.2}) 
  node[right,font=\\small]{$mg$};

% Tension force
\\draw[->,thick,green!60!black,line width=1.2pt]
  ({\\len*sin(\\angle)},{0.3-\\len*cos(\\angle)}) -- 
  ({\\len*sin(\\angle)-sin(\\angle)*1.5},{0.3-\\len*cos(\\angle)+cos(\\angle)*1.5})
  node[above,font=\\small]{$T$};

% Length label
\\node[gray,font=\\small,left] at ({0.5*\\len*sin(\\angle)/2},{0.3-0.5*\\len*cos(\\angle)}) {$L$};`,
  },
  {
    id: 'spring',
    label: 'Spring-Mass System',
    icon: '〰',
    code: `% Spring-mass system (horizontal)
\\tikzset{>=latex}

% Wall
\\fill[gray!30] (-0.4,-1) rectangle (0,1);
\\draw[thick] (0,-1) -- (0,1);

% Spring (zigzag pattern)
\\draw[thick,blue!70,decorate,
  decoration={zigzag, segment length=8pt, amplitude=5pt}
] (0,0) -- (3.5,0);
\\node[blue!70,above,font=\\small] at (1.75,0.4) {$k$};

% Mass block
\\fill[orange!25,draw=orange!80,thick,rounded corners=3pt]
  (3.5,-0.55) rectangle (5,0.55);
\\node[font=\\large\\bfseries,orange!90!black] at (4.25,0) {$m$};

% Ground / floor
\\draw[thick] (-0.4,-0.8) -- (6,-0.8);
\\fill[gray!15] (-0.4,-1.0) rectangle (6,-0.8);

% Displacement arrow
\\draw[<->,thick,green!60!black] (3.5,-1.3) -- (5,-1.3);
\\node[green!60!black,below,font=\\small] at (4.25,-1.35) {$x(t)$};
\\draw[thin,gray] (3.5,-1.1) -- (3.5,-1.5);
\\draw[thin,gray] (5,-1.1) -- (5,-1.5);

% Applied force
\\draw[->,thick,red,line width=1.4pt] (5,0) -- (5.9,0) node[right,font=\\small]{$F$};

% Equilibrium marker
\\draw[dashed,gray] (4.25,-0.8) -- (4.25,-1.1);`,
  },
  {
    id: 'pulley',
    label: 'Pulley System',
    icon: '⊙',
    code: `% Atwood machine
\\tikzset{>=latex}

% Ceiling
\\fill[gray!25] (-0.6,4.5) rectangle (0.6,4.8);
\\draw[thick] (-0.6,4.5) -- (0.6,4.5);

% Pulley
\\draw[thick,fill=gray!15] (0,4.0) circle (0.45);
\\fill[gray!50] (0,4.0) circle (0.09);
\\fill[gray!60] (-0.04,4.0) rectangle (0.04,4.5); % axle

% Ropes
\\draw[thick] (-0.45,4.0) -- (-0.45,2.2);
\\draw[thick] (0.45,4.0) -- (0.45,1.2);

% Left mass m1
\\fill[blue!25,draw=blue!70,thick,rounded corners=2pt]
  (-0.8,1.4) rectangle (0.1,2.2);
\\node[font=\\bfseries,blue!80] at (-0.35,1.8) {$m_1$};

% Right mass m2
\\fill[red!25,draw=red!70,thick,rounded corners=2pt]
  (0.1,0.3) rectangle (0.9,1.2);
\\node[font=\\bfseries,red!80] at (0.5,0.75) {$m_2$};

% Tensions
\\draw[->,thick,green!60!black] (-0.35,2.2) -- (-0.35,3.0) node[left,font=\\small]{$T$};
\\draw[->,thick,green!60!black] (0.5,1.2) -- (0.5,2.0) node[right,font=\\small]{$T$};

% Weights
\\draw[->,thick,red!70] (-0.35,1.4) -- (-0.35,0.5) node[left,font=\\small]{$m_1 g$};
\\draw[->,thick,red!70] (0.5,0.3) -- (0.5,-0.5) node[right,font=\\small]{$m_2 g$};

% Acceleration labels
\\draw[->,ultra thick,violet] (-0.8,1.8) -- (-1.5,1.8) node[left,font=\\small]{$a$};
\\draw[->,ultra thick,violet] (0.9,0.75) -- (1.6,0.75) node[right,font=\\small]{$a$};`,
  },
  {
    id: 'beam',
    label: 'Beam with Load',
    icon: '▬',
    code: `% Simply supported beam with UDL and point load
\\tikzset{>=latex}

% Beam
\\fill[gray!20,draw=gray!60,thick] (0,0) rectangle (8,0.3);

% Distributed load arrows
\\foreach \\x in {0.4,1.0,1.6,2.2,2.8,3.4,4.0} {
  \\draw[->,thick,blue!70] (\\x,1.2) -- (\\x,0.3);
}
\\draw[thick,blue!70] (0.4,1.2) -- (4.0,1.2);
\\node[blue!70,above,font=\\small] at (2.2,1.2) {$w_0$};

% Point load
\\draw[->,ultra thick,red] (6,2.2) -- (6,0.3);
\\node[red,right,font=\\small] at (6.1,1.6) {$P$};

% Pin support (left)
\\draw[thick,fill=gray!40] (0,0) -- (-0.4,-0.6) -- (0.4,-0.6) -- cycle;
\\draw[thick] (-0.5,-0.6) -- (0.5,-0.6);

% Roller support (right)
\\draw[thick,fill=gray!40] (8,0) -- (7.6,-0.5) -- (8.4,-0.5) -- cycle;
\\draw[thick] (7.5,-0.65) -- (8.5,-0.65);
\\draw[thick,fill=white] (7.7,-0.57) circle (0.09);
\\draw[thick,fill=white] (8.3,-0.57) circle (0.09);

% Reaction forces
\\draw[->,ultra thick,green!60!black] (0,-1.0) -- (0,0) node[left,font=\\small]{$R_A$};
\\draw[->,ultra thick,green!60!black] (8,-1.0) -- (8,0) node[right,font=\\small]{$R_B$};

% Span dimension
\\draw[<->,thin,gray] (0,-1.5) -- (8,-1.5);
\\node[gray,below,font=\\small] at (4,-1.55) {$L$};
\\draw[thin,gray] (0,-1.35) -- (0,-1.65);
\\draw[thin,gray] (8,-1.35) -- (8,-1.65);`,
  },
];
