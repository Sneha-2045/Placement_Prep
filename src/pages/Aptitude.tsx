import { useMemo, useState, useEffect } from 'react';
import { Layout } from '@/components/layout/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import { Brain, ChevronLeft, ChevronRight, Sparkles, Target, Timer, Trophy } from 'lucide-react';
import { cn } from '@/lib/utils';

type Difficulty = 'Easy' | 'Medium' | 'Hard';

interface QuestionOption {
  id: string;
  text: string;
}

interface AptitudeQuestion {
  id: string;
  prompt: string;
  topic: string;
  difficulty: Difficulty;
  options: QuestionOption[];
  correctOptionId: string;
  explanation: string;
}

interface AptitudeTest {
  id: string;
  title: string;
  focusArea: string;
  difficulty: Difficulty;
  durationMinutes: number;
  description: string;
  questions: AptitudeQuestion[];
}

const tests: AptitudeTest[] = [
  {
    id: 'quant-foundations',
    title: 'Quant Foundations',
    focusArea: 'Percentages · Ratios · Speed/Distance',
    difficulty: 'Easy',
    durationMinutes: 12,
    description: 'Warm up with arithmetic-heavy quant problems that appear in most aptitude screens.',
    questions: [
      {
        id: 'qf-1',
        prompt: 'A shopkeeper marks up an item by 40% and then offers a 10% discount on the marked price. What is the overall profit percentage?',
        topic: 'Percentages',
        difficulty: 'Easy',
        options: [
          { id: 'A', text: '20%' },
          { id: 'B', text: '26%' },
          { id: 'C', text: '30%' },
          { id: 'D', text: '34%' },
        ],
        correctOptionId: 'B',
        explanation: 'If cost is 100, marked price is 140. After a 10% discount, selling price is 126, giving a 26% profit.',
      },
      {
        id: 'qf-2',
        prompt: 'Two numbers are in the ratio 5:7. If their sum is 72, what is the larger number?',
        topic: 'Ratios',
        difficulty: 'Easy',
        options: [
          { id: 'A', text: '35' },
          { id: 'B', text: '42' },
          { id: 'C', text: '28' },
          { id: 'D', text: '30' },
        ],
        correctOptionId: 'B',
        explanation: '5x + 7x = 72 ⇒ 12x = 72 ⇒ x = 6. Larger number = 7x = 42.',
      },
      {
        id: 'qf-3',
        prompt: 'A train traveling at 72 km/h crosses a pole in 18 seconds. What is the length of the train?',
        topic: 'Speed & Distance',
        difficulty: 'Easy',
        options: [
          { id: 'A', text: '300 m' },
          { id: 'B', text: '320 m' },
          { id: 'C', text: '360 m' },
          { id: 'D', text: '380 m' },
        ],
        correctOptionId: 'C',
        explanation: '72 km/h = 20 m/s. Distance = speed × time = 20 × 18 = 360 m.',
      },
      {
        id: 'qf-4',
        prompt: 'Simple interest on a certain sum for 4 years at 9% p.a. is ₹720. What is the principal?',
        topic: 'Simple Interest',
        difficulty: 'Easy',
        options: [
          { id: 'A', text: '₹1,600' },
          { id: 'B', text: '₹2,000' },
          { id: 'C', text: '₹2,200' },
          { id: 'D', text: '₹2,500' },
        ],
        correctOptionId: 'B',
        explanation: 'SI = (P × R × T)/100 ⇒ 720 = (P × 9 × 4)/100 ⇒ P = 2,000.',
      },
      {
        id: 'qf-5',
        prompt: 'Pipe A fills a cistern in 12 hours while Pipe B fills it in 18 hours. Working together, how long will they take?',
        topic: 'Work & Time',
        difficulty: 'Easy',
        options: [
          { id: 'A', text: '6 hours' },
          { id: 'B', text: '7.2 hours' },
          { id: 'C', text: '8 hours' },
          { id: 'D', text: '9 hours' },
        ],
        correctOptionId: 'B',
        explanation: 'Combined rate = 1/12 + 1/18 = 5/36 ⇒ Time = 36/5 = 7.2 hours.',
      },
    ],
  },
  {
    id: 'logical-reasoning-sprint',
    title: 'Logical Reasoning Sprint',
    focusArea: 'Arrangements · Statements · Deductions',
    difficulty: 'Medium',
    durationMinutes: 15,
    description: 'Test your ability to convert words into logic with multi-step deduction questions.',
    questions: [
      {
        id: 'lr-1',
        prompt: 'If all coders are problem-solvers and some problem-solvers are designers, which statement must be true?',
        topic: 'Syllogisms',
        difficulty: 'Medium',
        options: [
          { id: 'A', text: 'All designers are coders.' },
          { id: 'B', text: 'Some coders are designers.' },
          { id: 'C', text: 'Some designers are coders.' },
          { id: 'D', text: 'No designer is a coder.' },
        ],
        correctOptionId: 'C',
        explanation: 'Some problem-solvers are designers and all coders ⊆ problem-solvers ⇒ overlap exists between coders and designers.',
      },
      {
        id: 'lr-2',
        prompt: 'Four friends sit in a row facing north. A sits left of B, C sits right of D, and B sits left of C. Who sits in the middle?',
        topic: 'Linear Arrangement',
        difficulty: 'Medium',
        options: [
          { id: 'A', text: 'A' },
          { id: 'B', text: 'B' },
          { id: 'C', text: 'C' },
          { id: 'D', text: 'D' },
        ],
        correctOptionId: 'B',
        explanation: 'Order from left: A, B, C, D. Middle positions are B and C, but question asks single middle ⇒ B sits at position 2 (just left of center).',
      },
      {
        id: 'lr-3',
        prompt: 'Statements: (1) Some tablets are phones. (2) No phone is a laptop. Which conclusion holds?',
        topic: 'Statements & Conclusions',
        difficulty: 'Medium',
        options: [
          { id: 'A', text: 'Some tablets are laptops.' },
          { id: 'B', text: 'No tablet is a laptop.' },
          { id: 'C', text: 'Some tablets are not laptops.' },
          { id: 'D', text: 'All tablets are phones.' },
        ],
        correctOptionId: 'C',
        explanation: 'Tablets that are phones cannot be laptops, so “some tablets are not laptops” is valid.',
      },
      {
        id: 'lr-4',
        prompt: 'In a code language, CLOUD is written as FROXG. How is RAIN written?',
        topic: 'Coding-Decoding',
        difficulty: 'Medium',
        options: [
          { id: 'A', text: 'UDLQ' },
          { id: 'B', text: 'TELP' },
          { id: 'C', text: 'UDMQ' },
          { id: 'D', text: 'VEMR' },
        ],
        correctOptionId: 'A',
        explanation: 'Each letter shifts +3 positions: R→U, A→D, I→L, N→Q, yielding UDLQ.',
      },
      {
        id: 'lr-5',
        prompt: 'A statement says “If a candidate solves at least 4 aptitude tests, they qualify for interviews.” Which is the contrapositive?',
        topic: 'Conditional Logic',
        difficulty: 'Medium',
        options: [
          { id: 'A', text: 'If they qualify, they solved 4 tests.' },
          { id: 'B', text: 'If they do not solve 4 tests, they do not qualify.' },
          { id: 'C', text: 'If they solved 3 tests, they qualify.' },
          { id: 'D', text: 'Only those who qualify solve 4 tests.' },
        ],
        correctOptionId: 'B',
        explanation: 'Contrapositive of “If P then Q” is “If not Q then not P.”',
      },
    ],
  },
  {
    id: 'data-interpretation-drill',
    title: 'Data Interpretation Drill',
    focusArea: 'Tables · Charts · Quick Math',
    difficulty: 'Hard',
    durationMinutes: 18,
    description: 'Endurance round with interpretation-heavy questions using condensed data sets.',
    questions: [
      {
        id: 'di-1',
        prompt: 'A company’s quarterly profits (in ₹ lakh) are 24, 30, 28, and 38. What is the percentage increase from Q1 to Q4?',
        topic: 'Data Tables',
        difficulty: 'Hard',
        options: [
          { id: 'A', text: '41.6%' },
          { id: 'B', text: '45.8%' },
          { id: 'C', text: '50.0%' },
          { id: 'D', text: '58.3%' },
        ],
        correctOptionId: 'D',
        explanation: 'Increase = 14 on base 24 ⇒ (14/24) × 100 ≈ 58.3%.',
      },
      {
        id: 'di-2',
        prompt: 'A pie chart shows hiring sources: Referrals 30%, Campus 25%, Job Boards 35%, Other 10%. If total hires = 160, how many came via Job Boards?',
        topic: 'Pie Charts',
        difficulty: 'Hard',
        options: [
          { id: 'A', text: '40' },
          { id: 'B', text: '48' },
          { id: 'C', text: '52' },
          { id: 'D', text: '56' },
        ],
        correctOptionId: 'D',
        explanation: '35% of 160 = 56 hires.',
      },
      {
        id: 'di-3',
        prompt: 'Average score of 5 candidates is 78. If top three average 84, what is the average of the remaining two?',
        topic: 'Averages',
        difficulty: 'Hard',
        options: [
          { id: 'A', text: '66' },
          { id: 'B', text: '68' },
          { id: 'C', text: '69' },
          { id: 'D', text: '72' },
        ],
        correctOptionId: 'C',
        explanation: 'Total = 5 × 78 = 390. Top three sum = 3 × 84 = 252. Remaining two sum = 138 ⇒ average = 138/2 = 69.',
      },
      {
        id: 'di-4',
        prompt: 'A bar chart shows monthly website visits (in ’000) as 40, 52, 48, 60 for Jan–Apr. What is the month-over-month drop from Feb to Mar?',
        topic: 'Bar Charts',
        difficulty: 'Hard',
        options: [
          { id: 'A', text: '2,000' },
          { id: 'B', text: '3,000' },
          { id: 'C', text: '4,000' },
          { id: 'D', text: '5,000' },
        ],
        correctOptionId: 'C',
        explanation: 'Drop = (52 − 48) × 1,000 = 4,000 visits.',
      },
      {
        id: 'di-5',
        prompt: 'A table lists defect counts over five days: 5, 7, 6, 9, 3. What is the median number of defects?',
        topic: 'Statistics',
        difficulty: 'Hard',
        options: [
          { id: 'A', text: '5' },
          { id: 'B', text: '6' },
          { id: 'C', text: '7' },
          { id: 'D', text: '6.5' },
        ],
        correctOptionId: 'B',
        explanation: 'Sorted counts: 3, 5, 6, 7, 9 ⇒ median is 6.',
      },
    ],
  },
  {
    id: 'verbal-reasoning-basics',
    title: 'Verbal Reasoning Basics',
    focusArea: 'Synonyms · Antonyms · Analogies',
    difficulty: 'Easy',
    durationMinutes: 10,
    description: 'Build vocabulary and word relationship skills with classic verbal reasoning patterns.',
    questions: [
      {
        id: 'vr-1',
        prompt: 'Choose the word most similar in meaning to "ABUNDANT":',
        topic: 'Synonyms',
        difficulty: 'Easy',
        options: [
          { id: 'A', text: 'Scarce' },
          { id: 'B', text: 'Plentiful' },
          { id: 'C', text: 'Rare' },
          { id: 'D', text: 'Limited' },
        ],
        correctOptionId: 'B',
        explanation: 'Abundant means existing in large quantities, making "Plentiful" the closest synonym.',
      },
      {
        id: 'vr-2',
        prompt: 'Select the antonym of "TRANSIENT":',
        topic: 'Antonyms',
        difficulty: 'Easy',
        options: [
          { id: 'A', text: 'Temporary' },
          { id: 'B', text: 'Permanent' },
          { id: 'C', text: 'Brief' },
          { id: 'D', text: 'Fleeting' },
        ],
        correctOptionId: 'B',
        explanation: 'Transient means temporary or short-lived, so "Permanent" is its direct opposite.',
      },
      {
        id: 'vr-3',
        prompt: 'Book is to Library as Car is to:',
        topic: 'Analogies',
        difficulty: 'Easy',
        options: [
          { id: 'A', text: 'Road' },
          { id: 'B', text: 'Garage' },
          { id: 'C', text: 'Driver' },
          { id: 'D', text: 'Engine' },
        ],
        correctOptionId: 'B',
        explanation: 'A book is stored in a library, just as a car is stored in a garage.',
      },
      {
        id: 'vr-4',
        prompt: 'Which word does NOT belong with the others?',
        topic: 'Word Classification',
        difficulty: 'Easy',
        options: [
          { id: 'A', text: 'Apple' },
          { id: 'B', text: 'Orange' },
          { id: 'C', text: 'Banana' },
          { id: 'D', text: 'Carrot' },
        ],
        correctOptionId: 'D',
        explanation: 'Apple, Orange, and Banana are fruits, while Carrot is a vegetable.',
      },
      {
        id: 'vr-5',
        prompt: 'Complete the sentence: "The manager was _____ about the project deadline."',
        topic: 'Contextual Usage',
        difficulty: 'Easy',
        options: [
          { id: 'A', text: 'Ambiguous' },
          { id: 'B', text: 'Explicit' },
          { id: 'C', text: 'Vague' },
          { id: 'D', text: 'Unclear' },
        ],
        correctOptionId: 'B',
        explanation: 'The context suggests clarity, so "Explicit" (clear and direct) fits best.',
      },
    ],
  },
  {
    id: 'number-series-mastery',
    title: 'Number Series Mastery',
    focusArea: 'Patterns · Sequences · Progressions',
    difficulty: 'Medium',
    durationMinutes: 12,
    description: 'Identify arithmetic, geometric, and complex patterns in number sequences.',
    questions: [
      {
        id: 'ns-1',
        prompt: 'What comes next in the series: 2, 6, 12, 20, 30, ?',
        topic: 'Arithmetic Patterns',
        difficulty: 'Medium',
        options: [
          { id: 'A', text: '40' },
          { id: 'B', text: '42' },
          { id: 'C', text: '44' },
          { id: 'D', text: '46' },
        ],
        correctOptionId: 'B',
        explanation: 'Differences: +4, +6, +8, +10, so next is +12. 30 + 12 = 42.',
      },
      {
        id: 'ns-2',
        prompt: 'Find the missing number: 3, 9, 27, 81, ?',
        topic: 'Geometric Progression',
        difficulty: 'Medium',
        options: [
          { id: 'A', text: '162' },
          { id: 'B', text: '243' },
          { id: 'C', text: '324' },
          { id: 'D', text: '405' },
        ],
        correctOptionId: 'B',
        explanation: 'Each term is multiplied by 3: 3×3=9, 9×3=27, 27×3=81, 81×3=243.',
      },
      {
        id: 'ns-3',
        prompt: 'What is the next number: 1, 4, 9, 16, 25, ?',
        topic: 'Square Numbers',
        difficulty: 'Medium',
        options: [
          { id: 'A', text: '30' },
          { id: 'B', text: '36' },
          { id: 'C', text: '40' },
          { id: 'D', text: '45' },
        ],
        correctOptionId: 'B',
        explanation: 'These are perfect squares: 1², 2², 3², 4², 5², so next is 6² = 36.',
      },
      {
        id: 'ns-4',
        prompt: 'Complete: 5, 11, 17, 23, 29, ?',
        topic: 'Arithmetic Sequence',
        difficulty: 'Medium',
        options: [
          { id: 'A', text: '33' },
          { id: 'B', text: '35' },
          { id: 'C', text: '37' },
          { id: 'D', text: '39' },
        ],
        correctOptionId: 'B',
        explanation: 'Common difference is +6: 5+6=11, 11+6=17, etc. Next: 29+6=35.',
      },
      {
        id: 'ns-5',
        prompt: 'Find the pattern: 2, 5, 11, 23, 47, ?',
        topic: 'Complex Patterns',
        difficulty: 'Medium',
        options: [
          { id: 'A', text: '89' },
          { id: 'B', text: '95' },
          { id: 'C', text: '101' },
          { id: 'D', text: '107' },
        ],
        correctOptionId: 'B',
        explanation: 'Each term = previous × 2 + 1: 2×2+1=5, 5×2+1=11, etc. Next: 47×2+1=95.',
      },
    ],
  },
  {
    id: 'probability-combinatorics',
    title: 'Probability & Combinatorics',
    focusArea: 'Permutations · Combinations · Probability',
    difficulty: 'Medium',
    durationMinutes: 15,
    description: 'Master counting principles and probability calculations for interview scenarios.',
    questions: [
      {
        id: 'pc-1',
        prompt: 'In how many ways can 3 books be arranged on a shelf?',
        topic: 'Permutations',
        difficulty: 'Medium',
        options: [
          { id: 'A', text: '3' },
          { id: 'B', text: '6' },
          { id: 'C', text: '9' },
          { id: 'D', text: '12' },
        ],
        correctOptionId: 'B',
        explanation: '3! = 3 × 2 × 1 = 6 ways to arrange 3 distinct items.',
      },
      {
        id: 'pc-2',
        prompt: 'A committee of 2 is to be formed from 5 people. How many combinations are possible?',
        topic: 'Combinations',
        difficulty: 'Medium',
        options: [
          { id: 'A', text: '5' },
          { id: 'B', text: '10' },
          { id: 'C', text: '15' },
          { id: 'D', text: '20' },
        ],
        correctOptionId: 'B',
        explanation: 'C(5,2) = 5!/(2!×3!) = (5×4)/(2×1) = 10 combinations.',
      },
      {
        id: 'pc-3',
        prompt: 'What is the probability of rolling a 6 on a fair die?',
        topic: 'Basic Probability',
        difficulty: 'Medium',
        options: [
          { id: 'A', text: '1/3' },
          { id: 'B', text: '1/4' },
          { id: 'C', text: '1/5' },
          { id: 'D', text: '1/6' },
        ],
        correctOptionId: 'D',
        explanation: 'One favorable outcome out of six possible outcomes: 1/6.',
      },
      {
        id: 'pc-4',
        prompt: 'Two coins are tossed. What is the probability of getting at least one head?',
        topic: 'Compound Probability',
        difficulty: 'Medium',
        options: [
          { id: 'A', text: '1/2' },
          { id: 'B', text: '1/3' },
          { id: 'C', text: '2/3' },
          { id: 'D', text: '3/4' },
        ],
        correctOptionId: 'D',
        explanation: 'Possible outcomes: HH, HT, TH, TT. At least one head in 3 out of 4 cases: 3/4.',
      },
      {
        id: 'pc-5',
        prompt: 'A bag has 3 red and 5 blue balls. One ball is drawn. What is the probability it is red?',
        topic: 'Conditional Probability',
        difficulty: 'Medium',
        options: [
          { id: 'A', text: '3/5' },
          { id: 'B', text: '3/8' },
          { id: 'C', text: '5/8' },
          { id: 'D', text: '1/2' },
        ],
        correctOptionId: 'B',
        explanation: 'Total balls = 8, red balls = 3. Probability = 3/8.',
      },
    ],
  },
  {
    id: 'algebra-fundamentals',
    title: 'Algebra Fundamentals',
    focusArea: 'Equations · Inequalities · Functions',
    difficulty: 'Medium',
    durationMinutes: 14,
    description: 'Solve linear equations, inequalities, and basic algebraic expressions quickly.',
    questions: [
      {
        id: 'alg-1',
        prompt: 'Solve for x: 3x + 7 = 22',
        topic: 'Linear Equations',
        difficulty: 'Medium',
        options: [
          { id: 'A', text: 'x = 4' },
          { id: 'B', text: 'x = 5' },
          { id: 'C', text: 'x = 6' },
          { id: 'D', text: 'x = 7' },
        ],
        correctOptionId: 'B',
        explanation: '3x = 22 - 7 = 15, so x = 15/3 = 5.',
      },
      {
        id: 'alg-2',
        prompt: 'If 2x - 5 > 11, what is the smallest integer value of x?',
        topic: 'Inequalities',
        difficulty: 'Medium',
        options: [
          { id: 'A', text: '7' },
          { id: 'B', text: '8' },
          { id: 'C', text: '9' },
          { id: 'D', text: '10' },
        ],
        correctOptionId: 'C',
        explanation: '2x > 16, so x > 8. Smallest integer is 9.',
      },
      {
        id: 'alg-3',
        prompt: 'Simplify: (x² + 5x + 6) / (x + 2)',
        topic: 'Polynomials',
        difficulty: 'Medium',
        options: [
          { id: 'A', text: 'x + 3' },
          { id: 'B', text: 'x + 4' },
          { id: 'C', text: 'x² + 3' },
          { id: 'D', text: 'x + 6' },
        ],
        correctOptionId: 'A',
        explanation: 'Factor numerator: (x+2)(x+3). Cancel (x+2) to get (x+3).',
      },
      {
        id: 'alg-4',
        prompt: 'If f(x) = 2x + 3, what is f(5)?',
        topic: 'Functions',
        difficulty: 'Medium',
        options: [
          { id: 'A', text: '10' },
          { id: 'B', text: '13' },
          { id: 'C', text: '15' },
          { id: 'D', text: '17' },
        ],
        correctOptionId: 'B',
        explanation: 'f(5) = 2(5) + 3 = 10 + 3 = 13.',
      },
      {
        id: 'alg-5',
        prompt: 'Solve the system: x + y = 10, x - y = 4',
        topic: 'System of Equations',
        difficulty: 'Medium',
        options: [
          { id: 'A', text: 'x=6, y=4' },
          { id: 'B', text: 'x=7, y=3' },
          { id: 'C', text: 'x=8, y=2' },
          { id: 'D', text: 'x=9, y=1' },
        ],
        correctOptionId: 'B',
        explanation: 'Adding equations: 2x = 14, so x = 7. Then 7 + y = 10, so y = 3.',
      },
    ],
  },
  {
    id: 'geometry-essentials',
    title: 'Geometry Essentials',
    focusArea: 'Area · Perimeter · Volume · Angles',
    difficulty: 'Hard',
    durationMinutes: 16,
    description: 'Apply geometric formulas for shapes, angles, and spatial reasoning problems.',
    questions: [
      {
        id: 'geo-1',
        prompt: 'A rectangle has length 12 cm and width 8 cm. What is its area?',
        topic: 'Area Calculation',
        difficulty: 'Hard',
        options: [
          { id: 'A', text: '80 cm²' },
          { id: 'B', text: '96 cm²' },
          { id: 'C', text: '100 cm²' },
          { id: 'D', text: '120 cm²' },
        ],
        correctOptionId: 'B',
        explanation: 'Area = length × width = 12 × 8 = 96 cm².',
      },
      {
        id: 'geo-2',
        prompt: 'A circle has radius 7 cm. What is its circumference? (Use π = 22/7)',
        topic: 'Circle Properties',
        difficulty: 'Hard',
        options: [
          { id: 'A', text: '44 cm' },
          { id: 'B', text: '48 cm' },
          { id: 'C', text: '50 cm' },
          { id: 'D', text: '52 cm' },
        ],
        correctOptionId: 'A',
        explanation: 'Circumference = 2πr = 2 × (22/7) × 7 = 44 cm.',
      },
      {
        id: 'geo-3',
        prompt: 'In a triangle, two angles are 45° and 60°. What is the third angle?',
        topic: 'Triangle Angles',
        difficulty: 'Hard',
        options: [
          { id: 'A', text: '65°' },
          { id: 'B', text: '70°' },
          { id: 'C', text: '75°' },
          { id: 'D', text: '80°' },
        ],
        correctOptionId: 'C',
        explanation: 'Sum of angles = 180°. Third angle = 180° - 45° - 60° = 75°.',
      },
      {
        id: 'geo-4',
        prompt: 'A cube has side length 5 cm. What is its volume?',
        topic: 'Volume Calculation',
        difficulty: 'Hard',
        options: [
          { id: 'A', text: '100 cm³' },
          { id: 'B', text: '125 cm³' },
          { id: 'C', text: '150 cm³' },
          { id: 'D', text: '175 cm³' },
        ],
        correctOptionId: 'B',
        explanation: 'Volume of cube = side³ = 5³ = 125 cm³.',
      },
      {
        id: 'geo-5',
        prompt: 'A right triangle has legs of 6 cm and 8 cm. What is the length of the hypotenuse?',
        topic: 'Pythagorean Theorem',
        difficulty: 'Hard',
        options: [
          { id: 'A', text: '9 cm' },
          { id: 'B', text: '10 cm' },
          { id: 'C', text: '11 cm' },
          { id: 'D', text: '12 cm' },
        ],
        correctOptionId: 'B',
        explanation: 'Using Pythagorean theorem: h² = 6² + 8² = 36 + 64 = 100, so h = 10 cm.',
      },
    ],
  },
  {
    id: 'time-work-problems',
    title: 'Time & Work Problems',
    focusArea: 'Efficiency · Pipes · Workers',
    difficulty: 'Hard',
    durationMinutes: 15,
    description: 'Master collaborative work scenarios, pipe filling, and efficiency calculations.',
    questions: [
      {
        id: 'tw-1',
        prompt: 'A can complete a work in 20 days, B in 30 days. Working together, how many days?',
        topic: 'Collaborative Work',
        difficulty: 'Hard',
        options: [
          { id: 'A', text: '10 days' },
          { id: 'B', text: '12 days' },
          { id: 'C', text: '15 days' },
          { id: 'D', text: '18 days' },
        ],
        correctOptionId: 'B',
        explanation: 'A\'s rate = 1/20, B\'s rate = 1/30. Combined = 1/20 + 1/30 = 5/60 = 1/12. Time = 12 days.',
      },
      {
        id: 'tw-2',
        prompt: 'Pipe A fills a tank in 6 hours, Pipe B empties it in 8 hours. If both are open, how long to fill?',
        topic: 'Pipes & Tanks',
        difficulty: 'Hard',
        options: [
          { id: 'A', text: '12 hours' },
          { id: 'B', text: '18 hours' },
          { id: 'C', text: '24 hours' },
          { id: 'D', text: '30 hours' },
        ],
        correctOptionId: 'C',
        explanation: 'Net rate = 1/6 - 1/8 = 4/24 - 3/24 = 1/24. Time to fill = 24 hours.',
      },
      {
        id: 'tw-3',
        prompt: '3 workers can build a wall in 12 days. How many days for 4 workers?',
        topic: 'Worker Efficiency',
        difficulty: 'Hard',
        options: [
          { id: 'A', text: '8 days' },
          { id: 'B', text: '9 days' },
          { id: 'C', text: '10 days' },
          { id: 'D', text: '11 days' },
        ],
        correctOptionId: 'B',
        explanation: 'Total work = 3 × 12 = 36 worker-days. With 4 workers: 36/4 = 9 days.',
      },
      {
        id: 'tw-4',
        prompt: 'A is twice as efficient as B. Together they finish in 6 days. How long for A alone?',
        topic: 'Relative Efficiency',
        difficulty: 'Hard',
        options: [
          { id: 'A', text: '6 days' },
          { id: 'B', text: '7 days' },
          { id: 'C', text: '8 days' },
          { id: 'D', text: '9 days' },
        ],
        correctOptionId: 'D',
        explanation: 'If B\'s rate = 1/x, A\'s rate = 2/x. Combined: 3/x = 1/6, so x = 18. A alone: 18/2 = 9 days.',
      },
      {
        id: 'tw-5',
        prompt: 'A machine produces 100 units in 5 hours. How many units in 8 hours?',
        topic: 'Production Rate',
        difficulty: 'Hard',
        options: [
          { id: 'A', text: '140' },
          { id: 'B', text: '150' },
          { id: 'C', text: '160' },
          { id: 'D', text: '180' },
        ],
        correctOptionId: 'C',
        explanation: 'Rate = 100/5 = 20 units/hour. In 8 hours: 20 × 8 = 160 units.',
      },
    ],
  },
];

const getDifficultyStyles = (difficulty: Difficulty) => {
  switch (difficulty) {
    case 'Easy':
      return 'bg-success/15 text-success';
    case 'Medium':
      return 'bg-warning/15 text-warning';
    case 'Hard':
      return 'bg-destructive/15 text-destructive';
    default:
      return 'bg-muted text-muted-foreground';
  }
};

export function Aptitude() {
  const [activeTestId, setActiveTestId] = useState<string | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>({});
  const [showResults, setShowResults] = useState(false);
  const [submissionReason, setSubmissionReason] = useState<'manual' | 'timeout' | null>(null);
  const [attemptHistory, setAttemptHistory] = useState<
    { testId: string; score: number; total: number; timestamp: number; timeUsed: number }[]
  >([]);
  const [timeLeft, setTimeLeft] = useState<number | null>(null);

  const activeTest = tests.find((test) => test.id === activeTestId) ?? null;
  const totalQuestions = activeTest?.questions.length ?? 0;
  const answeredCount = activeTest ? Object.keys(selectedOptions).length : 0;

  const score = useMemo(() => {
    if (!activeTest || !showResults) {
      return 0;
    }
    return activeTest.questions.filter((question) => selectedOptions[question.id] === question.correctOptionId).length;
  }, [activeTest, selectedOptions, showResults]);

  const accuracy = totalQuestions ? Math.round((score / totalQuestions) * 100) : 0;
  const progress = totalQuestions ? (answeredCount / totalQuestions) * 100 : 0;

  useEffect(() => {
    if (!activeTest) {
      setTimeLeft(null);
      return;
    }
    setTimeLeft(activeTest.durationMinutes * 60);
  }, [activeTestId, activeTest]);

  useEffect(() => {
    if (!activeTest || showResults || timeLeft === null) {
      return;
    }
    if (timeLeft === 0) {
      handleSubmit('timeout');
      return;
    }
    const interval = setInterval(() => {
      setTimeLeft((prev) => (prev === null ? prev : Math.max(prev - 1, 0)));
    }, 1000);
    return () => clearInterval(interval);
  }, [activeTest, showResults, timeLeft]);

  const handleStartTest = (testId: string) => {
    setActiveTestId(testId);
    setCurrentQuestionIndex(0);
    setSelectedOptions({});
    setShowResults(false);
    setSubmissionReason(null);
  };

  const handleOptionSelect = (questionId: string, optionId: string) => {
    if (showResults) return;
    setSelectedOptions((prev) => ({
      ...prev,
      [questionId]: optionId,
    }));
  };

  const handleSubmit = (reason: 'manual' | 'timeout') => {
    if (!activeTest) return;
    if (showResults) return;
    setShowResults(true);
    setSubmissionReason(reason);
    setAttemptHistory((prev) => [
      {
        testId: activeTest.id,
        score: activeTest.questions.filter((q) => selectedOptions[q.id] === q.correctOptionId).length,
        total: activeTest.questions.length,
        timestamp: Date.now(),
        timeUsed: activeTest.durationMinutes * 60 - (timeLeft ?? activeTest.durationMinutes * 60),
      },
      ...prev.slice(0, 9),
    ]);
  };

  const handleReset = () => {
    if (!activeTest) return;
    handleStartTest(activeTest.id);
  };

  const formattedTimeLeft = useMemo(() => {
    if (timeLeft === null) return '--:--';
    const minutes = Math.floor(timeLeft / 60)
      .toString()
      .padStart(2, '0');
    const seconds = (timeLeft % 60).toString().padStart(2, '0');
    return `${minutes}:${seconds}`;
  }, [timeLeft]);

  const currentQuestion = activeTest?.questions[currentQuestionIndex];
  const canGoPrev = currentQuestionIndex > 0;
  const canGoNext = !!activeTest && currentQuestionIndex < activeTest.questions.length - 1;

  return (
    <Layout isAuthenticated>
      <div className="max-w-7xl mx-auto p-6 space-y-8">
        <Card className="bg-gradient-to-r from-primary/10 via-primary/5 to-transparent border-primary/20">
          <CardContent className="p-8 flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-sm uppercase tracking-widest text-primary font-semibold flex items-center gap-2">
                <Brain className="h-4 w-4" />
                Aptitude Lab
              </p>
              <h1 className="text-3xl md:text-4xl font-bold mt-3">Solve curated aptitude tests in 5-question sprints</h1>
              <p className="text-muted-foreground mt-3">
                Each test mirrors hiring assessments: time-boxed, balanced, and fully explorable with instant solutions.
              </p>
            </div>
            <div className="space-y-3 w-full md:w-auto">
              <div className="p-4 rounded-xl bg-background/80 shadow-sm">
                <p className="text-sm text-muted-foreground">Tests available</p>
                <p className="text-3xl font-semibold">{tests.length}</p>
              </div>
              <div className="p-4 rounded-xl bg-background/80 shadow-sm">
                <p className="text-sm text-muted-foreground">Questions per test</p>
                <p className="text-3xl font-semibold">5</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {tests.map((test) => (
            <Card
              key={test.id}
              className={cn(
                'hover:border-primary transition-all',
                activeTestId === test.id && 'border-primary shadow-lg',
              )}
            >
              <CardHeader>
                <CardTitle className="flex items-center justify-between gap-2">
                  <span>{test.title}</span>
                  <Badge className={getDifficultyStyles(test.difficulty)}>{test.difficulty}</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-muted-foreground">{test.description}</p>
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Timer className="h-4 w-4" />
                    {test.durationMinutes} min
                  </span>
                  <span className="flex items-center gap-1">
                    <Target className="h-4 w-4" />
                    {test.questions.length} Qs
                  </span>
                </div>
                <p className="text-xs uppercase tracking-wide text-muted-foreground">{test.focusArea}</p>
                <Button
                  className="w-full"
                  variant={activeTestId === test.id ? 'default' : 'outline'}
                  onClick={() => handleStartTest(test.id)}
                >
                  {activeTestId === test.id ? 'Resume Test' : 'Start Test'}
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>

        {activeTest && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card className="lg:col-span-2">
              <CardHeader className="flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Question {currentQuestionIndex + 1} of {totalQuestions}</p>
                    <CardTitle>{activeTest.title}</CardTitle>
                  </div>
                  <Badge className={cn('flex items-center gap-1', getDifficultyStyles(activeTest.difficulty))}>
                    <Sparkles className="h-3 w-3" />
                    {activeTest.difficulty}
                  </Badge>
                </div>
                <div className="flex items-center gap-3 text-sm text-muted-foreground">
                  <Timer className="h-4 w-4 text-primary" />
                  <span className="font-mono text-base text-foreground">{formattedTimeLeft}</span>
                  <span className="text-xs uppercase tracking-wider">remaining</span>
                </div>
                <Progress value={progress} className="h-2" />
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <p className="text-sm font-semibold text-primary/80 uppercase tracking-wide">{currentQuestion?.topic}</p>
                  <h2 className="text-xl font-semibold mt-2">{currentQuestion?.prompt}</h2>
                </div>
                <div className="grid gap-3">
                  {currentQuestion &&
                    currentQuestion.options.map((option) => {
                      const questionId = currentQuestion.id;
                      const correctId = currentQuestion.correctOptionId;
                      const isSelected = selectedOptions[questionId] === option.id;
                      const showCorrect = showResults && option.id === correctId;
                      const showIncorrect = showResults && isSelected && option.id !== correctId;
                      return (
                        <button
                          key={option.id}
                          className={cn(
                            'w-full text-left border rounded-lg p-4 transition-all',
                            'hover:border-primary/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40',
                            isSelected && !showResults && 'border-primary bg-primary/10',
                            showCorrect && 'border-success text-success bg-success/10',
                            showIncorrect && 'border-destructive text-destructive bg-destructive/10',
                          )}
                          onClick={() => handleOptionSelect(questionId, option.id)}
                        >
                          <span className="font-semibold mr-2">{option.id}.</span>
                          {option.text}
                        </button>
                      );
                    })}
                </div>
                <div className="flex flex-wrap gap-3 justify-between">
                  <div className="flex gap-3">
                    <Button variant="outline" onClick={() => setCurrentQuestionIndex((idx) => idx - 1)} disabled={!canGoPrev}>
                      <ChevronLeft className="h-4 w-4 mr-1" />
                      Previous
                    </Button>
                    <Button variant="outline" onClick={() => setCurrentQuestionIndex((idx) => idx + 1)} disabled={!canGoNext}>
                      Next
                      <ChevronRight className="h-4 w-4 ml-1" />
                    </Button>
                  </div>
                  <div className="flex gap-3">
                    <Button variant="secondary" onClick={handleReset}>
                      Reset Test
                    </Button>
                    <Button onClick={() => handleSubmit('manual')} disabled={showResults || answeredCount === 0}>
                      Submit Test
                    </Button>
                  </div>
                </div>
                {showResults && currentQuestion && (
                  <div className="p-4 rounded-lg bg-muted/50 text-sm">
                    <p className="font-semibold mb-1">Explanation</p>
                    <p className="text-muted-foreground">{currentQuestion.explanation}</p>
                  </div>
                )}
              </CardContent>
            </Card>

            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Trophy className="h-5 w-5 text-primary" />
                    Test Snapshot
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 rounded-lg bg-muted/40">
                      <p className="text-xs uppercase text-muted-foreground">Answered</p>
                      <p className="text-2xl font-semibold">{answeredCount}</p>
                    </div>
                    <div className="p-4 rounded-lg bg-muted/40">
                      <p className="text-xs uppercase text-muted-foreground">Pending</p>
                      <p className="text-2xl font-semibold">{totalQuestions - answeredCount}</p>
                    </div>
                  </div>
                  <Separator />
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span>Accuracy (current run)</span>
                      <span className="font-semibold">{showResults ? `${accuracy}%` : '--'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Time used</span>
                      <span className="font-semibold">
                        {activeTest.durationMinutes * 60 - (timeLeft ?? activeTest.durationMinutes * 60)} sec
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Submission</span>
                      <span className="font-semibold capitalize">{submissionReason ?? 'in progress'}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Attempt History</CardTitle>
                </CardHeader>
                <CardContent>
                  {attemptHistory.length === 0 ? (
                    <p className="text-sm text-muted-foreground">No completed attempts yet.</p>
                  ) : (
                    <div className="space-y-4">
                      {attemptHistory.map((attempt) => {
                        const testMeta = tests.find((test) => test.id === attempt.testId);
                        return (
                          <div key={attempt.timestamp} className="p-3 rounded-lg border">
                            <div className="flex items-center justify-between">
                              <p className="font-semibold">{testMeta?.title}</p>
                              <Badge>{Math.round((attempt.score / attempt.total) * 100)}%</Badge>
                            </div>
                            <p className="text-sm text-muted-foreground">
                              {new Date(attempt.timestamp).toLocaleString()} · {attempt.score}/{attempt.total} correct ·{' '}
                              {attempt.timeUsed}s used
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        )}

        {showResults && activeTest && (
          <Card>
            <CardHeader>
              <CardTitle>Detailed Review</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Tabs defaultValue="breakdown">
                <TabsList>
                  <TabsTrigger value="breakdown">Question Breakdown</TabsTrigger>
                  <TabsTrigger value="solutions">Explanations</TabsTrigger>
                </TabsList>
                <TabsContent value="breakdown" className="space-y-3">
                  {activeTest.questions.map((question, idx) => {
                    const picked = selectedOptions[question.id];
                    const isCorrect = picked === question.correctOptionId;
                    return (
                      <div key={question.id} className="p-4 border rounded-lg space-y-2">
                        <div className="flex items-center justify-between">
                          <p className="font-semibold">
                            {idx + 1}. {question.prompt}
                          </p>
                          <Badge className={isCorrect ? 'bg-success/20 text-success' : 'bg-destructive/20 text-destructive'}>
                            {isCorrect ? 'Correct' : 'Incorrect'}
                          </Badge>
                        </div>
                        <p className="text-sm">Your answer: {picked ?? 'Not attempted'}</p>
                        <p className="text-sm">Correct answer: {question.correctOptionId}</p>
                      </div>
                    );
                  })}
                </TabsContent>
                <TabsContent value="solutions" className="space-y-3">
                  {activeTest.questions.map((question, idx) => (
                    <div key={question.id} className="p-4 border rounded-lg space-y-2">
                      <p className="font-semibold">
                        {idx + 1}. {question.prompt}
                      </p>
                      <p className="text-sm text-muted-foreground">{question.explanation}</p>
                    </div>
                  ))}
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        )}
      </div>
    </Layout>
  );
}

export default Aptitude;

