
export const ART_LEVELS = {
  BEGINNER: "beginner",
  BASICS: "basics",
  INTERMEDIATE: "intermediate",
};

export const CURRICULUM = [
  {
    id: "foundations",
    title: "Drawing Foundations",
    description: "Learn to observe and simplify what you see.",
    level: ART_LEVELS.BEGINNER,
    skills: ["observation", "linework", "shape", "form"],
    lessons: [
      {
        id: "observe-before-drawing",
        title: "Observe Before You Draw",
        duration: 10,
        skill: "observation",
        objectives: [
          "Identify the largest shapes in a subject.",
          "Notice angles, negative spaces, and overall proportions.",
        ],
        exercise: {
          title: "Five-Minute Observation",
          instructions:
            "Choose a simple object. Spend two minutes observing it, then sketch its largest shapes without adding details.",
          materials: ["Pencil", "Paper", "Any simple object"],
          duration: 10,
        },
      },
      {
        id: "confident-lines",
        title: "Lines With Purpose",
        duration: 15,
        skill: "linework",
        objectives: [
          "Use light exploratory lines.",
          "Use deliberate lines to describe important edges.",
        ],
        exercise: {
          title: "Line Control Sheet",
          instructions:
            "Draw rows of straight, curved, short, and long lines. Focus on control rather than perfection.",
          materials: ["Pencil or pen", "Paper"],
          duration: 10,
        },
      },
      {
        id: "basic-shapes",
        title: "Build With Basic Shapes",
        duration: 20,
        skill: "shape",
        objectives: [
          "Simplify objects into circles, ovals, rectangles, and triangles.",
          "Combine simple shapes into a recognizable structure.",
        ],
        exercise: {
          title: "Shape Breakdown",
          instructions:
            "Choose three household objects and sketch each using only three to six basic shapes.",
          materials: ["Pencil", "Paper"],
          duration: 15,
        },
      },
      {
        id: "forms-and-volume",
        title: "Turn Shapes Into Forms",
        duration: 20,
        skill: "form",
        objectives: [
          "Distinguish flat shapes from three-dimensional forms.",
          "Construct objects using spheres, cylinders, cones, and boxes.",
        ],
        exercise: {
          title: "Three-Dimensional Forms",
          instructions:
            "Draw a sphere, a box, and a cylinder. Add only enough detail to make their forms clear.",
          materials: ["Pencil", "Paper"],
          duration: 15,
        },
      },
    ],
  },
  {
    id: "structure",
    title: "Structure and Accuracy",
    description: "Build more believable drawings through proportion and perspective.",
    level: ART_LEVELS.BASICS,
    skills: ["proportion", "construction", "perspective", "anatomy"],
    lessons: [
      {
        id: "proportion-checks",
        title: "Compare Proportions",
        duration: 20,
        skill: "proportion",
        objectives: [
          "Compare the relative size of different parts.",
          "Check angles and distances before refining details.",
        ],
        exercise: {
          title: "Measure Before Refining",
          instructions:
            "Draw a simple reference object. Compare the height, width, and placement of its major parts before adding detail.",
          materials: ["Pencil", "Paper", "Reference object"],
          duration: 20,
        },
      },
      {
        id: "perspective-basics",
        title: "Understand Perspective",
        duration: 25,
        skill: "perspective",
        objectives: [
          "Recognize how parallel edges appear to converge.",
          "Use a horizon line and a vanishing point in a simple scene.",
        ],
        exercise: {
          title: "A Simple Room",
          instructions:
            "Draw a room using one vanishing point. Add a floor, two walls, and a simple piece of furniture.",
          materials: ["Pencil", "Ruler", "Paper"],
          duration: 20,
        },
      },
      {
        id: "light-and-shadow",
        title: "Light and Shadow",
        duration: 25,
        skill: "shading",
        objectives: [
          "Identify the direction of a light source.",
          "Separate light, midtone, and shadow areas.",
        ],
        exercise: {
          title: "Three-Value Study",
          instructions:
            "Draw a sphere and shade it using three distinct value groups: light, middle value, and shadow.",
          materials: ["Pencil", "Paper"],
          duration: 20,
        },
      },
    ],
  },
  {
    id: "visual-language",
    title: "Colour and Composition",
    description: "Create clearer, more intentional artwork.",
    level: ART_LEVELS.INTERMEDIATE,
    skills: ["color", "composition", "texture", "rendering"],
    lessons: [
      {
        id: "color-relationships",
        title: "Colour Relationships",
        duration: 25,
        skill: "color",
        objectives: [
          "Recognize warm and cool colour relationships.",
          "Create a small palette with intentional contrast.",
        ],
        exercise: {
          title: "Limited Palette",
          instructions:
            "Create a small study using three main colours. Explore how changing their relationships affects the mood.",
          materials: ["Your preferred colour medium", "Paper"],
          duration: 20,
        },
      },
      {
        id: "composition-focus",
        title: "Guide the Viewer's Eye",
        duration: 25,
        skill: "composition",
        objectives: [
          "Identify a clear focal point.",
          "Arrange large shapes to guide the viewer's attention.",
        ],
        exercise: {
          title: "Three Thumbnails",
          instructions:
            "Create three tiny compositions of the same subject. Change the placement and size of the main shapes in each.",
          materials: ["Pencil or preferred medium", "Paper"],
          duration: 20,
        },
      },
    ],
  },
];

export function getAllLessons() {
  return CURRICULUM.flatMap((stage) =>
    stage.lessons.map((lesson) => ({
      ...lesson,
      stageId: stage.id,
      stageTitle: stage.title,
      level: stage.level,
    }))
  );
}

export function getLessonById(lessonId) {
  return getAllLessons().find((lesson) => lesson.id === lessonId) || null;
}

export function getStageById(stageId) {
  return CURRICULUM.find((stage) => stage.id === stageId) || null;
}
