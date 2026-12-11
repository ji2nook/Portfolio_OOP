import { Portfolio } from './app/Portfolio.js';
import { ProjectView } from './views/ProjectView.js';
import { FilterBar } from './ui/FilterBar.js';
import { ScrollSpy } from './ui/ScrollSpy.js';

const projectSection = document.querySelector('#project');

const portfolio = new Portfolio(
    projectSection,
    new ProjectView(),
    'data/projects.json',
);
const { entries, tags } = await portfolio.showProjects();

// Filter Bar는 필터링된 프로젝트가 있을 때만
if (entries.length > 0) new FilterBar(projectSection, entries, tags).start();

new ScrollSpy(
    document.querySelector('.site-nav'),
    [...document.querySelectorAll('main > section[id], footer[id]')],
).start();