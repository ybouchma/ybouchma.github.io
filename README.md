# Youssef Bouchmama · Portfolio

A handwritten portfolio with selected AI and software projects, a résumé, and an interactive sketchpad. Doodles last until you reload the page. The ink choice is saved in the browser.

## Run locally

Use Node.js 24, the version used by the deployment workflow.

```sh
npm ci
npm run dev
```

To check the production build locally, run these commands.

```sh
npm run build
npm run preview
```

Edit the project list in `src/projects.js` and the homepage links in `index.html`. The public résumé is in `public/youssef-bouchmama-resume.pdf`.

## Publish on GitHub Pages

1. Push the project to the `main` branch of your GitHub repository.
2. In **Settings → Pages → Build and deployment**, select **GitHub Actions** as the source. [GitHub Pages setup](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site#publishing-with-a-custom-github-actions-workflow)
3. In **Actions → Deploy portfolio to GitHub Pages**, run the workflow. Later pushes to `main` deploy automatically. The **github-pages** environment shows the published URL.

The build uses relative asset URLs, so the same workflow works for both a repository subpath and a root Pages site.
