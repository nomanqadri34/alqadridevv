import { FaDatabase } from 'react-icons/fa';
import { GrMysql } from 'react-icons/gr';
import {
  SiBootstrap, SiCss3, SiDocker, SiExpress, SiFirebase, SiGit, SiGithub, SiGraphql, SiHeroku, SiHtml5,
  SiJavascript, SiJest, SiJquery, SiMongodb, SiNetlify, SiNodedotjs, SiPostgresql, SiPostman,
  SiPython, SiReact, SiRedux, SiSass, SiSocketdotio, SiTailwindcss, SiTypescript, SiVercel, SiWebpack,
} from 'react-icons/si';

/** Official brand SVGs. Colours are the brand's own, lightened where the original is too dark for a black page. */
export const skillIcons = {
  HTML5: [SiHtml5, '#f0653a'],
  CSS3: [SiCss3, '#3d9be0'],
  JavaScript: [SiJavascript, '#f7df1e'],
  'React.js': [SiReact, '#61dafb'],
  Redux: [SiRedux, '#a98be0'],
  TypeScript: [SiTypescript, '#4d94e0'],
  'Tailwind CSS': [SiTailwindcss, '#22c3dd'],
  Bootstrap: [SiBootstrap, '#a27fe0'],
  SASS: [SiSass, '#d983ad'],
  jQuery: [SiJquery, '#4ba3e0'],
  'Node.js': [SiNodedotjs, '#6cc04a'],
  'Express.js': [SiExpress, '#ffffff'],
  Python: [SiPython, '#5b9bd5'],
  GraphQL: [SiGraphql, '#f04bb0'],
  'Socket.io': [SiSocketdotio, '#ffffff'],
  MongoDB: [SiMongodb, '#5cb85c'],
  Firebase: [SiFirebase, '#ffca28'],
  MySQL: [GrMysql, '#6fa8d0'],
  PostgreSQL: [SiPostgresql, '#7d9cf0'],
  SQL: [FaDatabase, '#e0b988'], // a language, so it has no brand logo
  GitHub: [SiGithub, '#ffffff'],
  Git: [SiGit, '#f4633f'],
  Postman: [SiPostman, '#ff7a45'],
  Docker: [SiDocker, '#3fa2f2'],
  Jest: [SiJest, '#e5536a'],
  Webpack: [SiWebpack, '#8dd6f9'],
  Vercel: [SiVercel, '#ffffff'],
  Netlify: [SiNetlify, '#26cdbf'],
  Heroku: [SiHeroku, '#a98be0'],
};
