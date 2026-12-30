/** [name, self-rated proficiency %] by category. */
export const skillLevels: Record<string, [string, number][]> = {
  Frontend: [['HTML5', 95], ['CSS3', 90], ['JavaScript', 92], ['React.js', 93], ['Redux', 85], ['TypeScript', 80], ['Tailwind CSS', 95], ['Bootstrap', 88], ['SASS', 82], ['jQuery', 85]],
  Backend: [['Node.js', 95], ['Express.js', 90], ['Python', 87], ['GraphQL', 78], ['Socket.io', 82]],
  Database: [['MongoDB', 92], ['Firebase', 88], ['MySQL', 83], ['PostgreSQL', 80], ['SQL', 85]],
  Tools: [['GitHub', 95], ['Git', 93], ['Postman', 90], ['Docker', 75], ['Jest', 80], ['Webpack', 78], ['Vercel', 92], ['Netlify', 90], ['Heroku', 85]],
};
