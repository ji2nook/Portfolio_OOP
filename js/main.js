import { Portfolio } from './app/Portfolio.js';
import { ProjectView } from './views/ProjectView.js';
import { ScrollSpy } from './ui/ScrollSpy.js';

const portfolio = new Portfolio(
    document.querySelector('#project'),
    new ProjectView(),
    'data/projects.json',
);
await portfolio.showProjects();

new ScrollSpy(
    document.querySelector('.site-nav'),
    [...document.querySelectorAll('main > section[id], footer[id]')],
).start();