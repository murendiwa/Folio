import personal from '../assets/project-personal.webp'
import portfolio from '../assets/project-portfolio.webp'

// The tracks, in playing order. The record draws one band for each.
export const projects = [
  {
    title: 'RaceDay API',
    note: 'Programming coursework, delivered',
    text: 'A web API for running, walking and cycling events. Organisers publish events and routes, participants enrol, and everyone can read the leaderboard. Role checks guard protected endpoints, passwords are hashed with BCrypt, and 65 unit tests run through GitHub Actions.',
    tools: 'C#, ASP.NET Core, EF Core, SQL Server, xUnit',
    code: 'https://github.com/murendiwa/POE-Part2',
  },
  {
    title: 'Access Desk',
    note: 'Class exercise, delivered',
    text: 'An authentication system for participants and organisers, with an admin check that confirms whether the system recognises a person. A layered web API with models, controllers and services.',
    tools: 'C#, ASP.NET Web API',
  },
  {
    title: 'Personal site',
    note: 'Personal project, live',
    text: 'My first repository, and the site about me beyond work. Play a virtual piano, browse the albums I love and try a personal finance calculator.',
    tools: 'HTML, CSS, JavaScript',
    image: personal,
    code: 'https://github.com/murendiwa/myFirst',
    live: 'https://murendiwa.github.io/myFirst/',
  },
  {
    title: 'Jacaranda portfolio',
    note: 'Professional project, live',
    text: 'My other portfolio, coloured after Pretoria in blossom, with wind that moves around your cursor. Every change to the main branch publishes itself.',
    tools: 'React, Tailwind CSS, Vite',
    image: portfolio,
    code: 'https://github.com/murendiwa/MyProFolio',
    live: 'https://murendiwa.github.io/MyProFolio/',
  },
  {
    title: 'FinTrack',
    note: 'Human-computer interaction coursework, concept',
    text: 'A personal finance web app concept, taken from user research and usability principles through to a full design report. The aim was to make budgeting feel simple instead of stressful.',
    tools: 'User research, interface design',
  },
  {
    title: 'Hangman',
    note: 'Personal project, playable',
    text: 'The word game in the console. The rules live in a class of their own that never prints or reads input, so a windowed version could reuse them unchanged.',
    tools: 'Java',
    code: 'https://github.com/murendiwa/hangMan',
  },
]
