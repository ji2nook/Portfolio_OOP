import { Portfolio } from "./app/Portfolio.js";
import { ProjectView } from "./views/ProjectView.js";

const portfolio = new Portfolio(
    document.querySelector('#project'),
    new ProjectView(),
    'data/projects.json',
);
await portfolio.showProjects();