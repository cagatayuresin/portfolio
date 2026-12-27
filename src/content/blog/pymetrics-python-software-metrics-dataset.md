---
title: "PyMetrics: A Python Software Metrics Dataset from 94 Repositories"
description: "I built PyMetrics and published a Kaggle dataset covering 94 Python repositories. Explore code complexity, maintainability, and class design by commit."
pubDate: 2026-12-27
tags: ["python", "software-metrics", "static-analysis", "kaggle", "software-engineering"]
cover:
  src: "/blog/covers/pymetrics-python-software-metrics-dataset-cover.jpg"
  alt: "A teal magnifying glass over a branching syntax tree connected to a grid of data points"
---

I built [PyMetrics](https://github.com/cagatayuresin/py-metrics) to make it easier to study how Python software is structured across projects. I then used it to collect static analysis metrics from **94 public Python repositories** and published the [Python Software Metrics dataset on Kaggle](https://www.kaggle.com/datasets/cagatayuresin/pymetrics-python-software-metrics).

The first release covers **22,297 Python files and 32,426 classes**, with separate tables for functions and methods. The collection spans web frameworks such as Django, Flask, and FastAPI, scientific libraries such as NumPy and SciPy, and developer tools such as pytest and mypy.

I also published a [starter notebook on Kaggle](https://www.kaggle.com/code/cagatayuresin/pymetrics-starter-analysis). You can open it to explore the measurements without cloning any of the 94 repositories or setting up the analysis tools.

## Why I built PyMetrics

Suppose you want to study how Python projects organize their code. You might start with a question about whether classes with more methods also tend to depend on more classes. Before you can explore that question, you have to choose repository revisions, decide which files to include, run the same tools across projects, and make sure the results use consistent definitions.

That collection work is what I wanted to make reusable. I built the analyzer so another developer could apply the same workflow to a different set of repositories. I published the measurements separately so a researcher could start with a question and a table of data.

One design decision connects the two. **Every measurement can be traced back to the Git commit I analyzed.** A branch such as `main` moves over time. A commit hash lets you go back to the source that produced a particular row.

## How PyMetrics collects software metrics

PyMetrics is an open-source application you can run with Docker Compose. You submit a GitHub repository through the web interface or REST API and choose a branch, tag, or specific commit. A background worker checks out the snapshot, analyzes the Python files, and exports the results as CSV files or a ZIP archive.

I brought several tools together in the same workflow. Radon measures code size, cyclomatic complexity, the Maintainability Index, and Halstead metrics. I wrote a Python abstract syntax tree walker to extract class design metrics, including inheritance depth and coupling between classes. PyMetrics also records imports and findings from Pylint, Ruff, and Bandit.

The [PyMetrics documentation](https://cagatayuresin.github.io/py-metrics/) covers installation and usage. The [metrics reference](https://github.com/cagatayuresin/py-metrics/blob/main/docs/metrics.md) explains how to interpret individual columns, including the class metrics and the inputs to the Maintainability Index.

## Inside the Kaggle dataset

I kept each repository in its own folder. The top-level `projects.csv` serves as a catalog, with the repository URL, branch, commit hash, analysis date, and path to each folder. Every folder contains the same four tables.

| Table | What you can explore |
| --- | --- |
| `metrics_file.csv` | File size, complexity, maintainability, imports, and static analysis findings |
| `metrics_class.csv` | Method counts, inheritance depth, coupling, and cohesion |
| `metrics_function.csv` | Function and method names, source line ranges, cyclomatic complexity, and Halstead metrics |
| `metrics_summary.csv` | Repository totals and averages for the analyzed snapshot |

For example, the Flask entry in the catalog points to [commit `49943b5a9441`](https://github.com/pallets/flask/tree/49943b5a94413a530761350f04e896f76e8d620e). If a function catches your attention, its relative path and line range tell you where to look in that revision. You can read the implementation alongside the measurement.

The release captures one snapshot per repository and excludes test files. It contains derived measurements, with the source code remaining in the upstream repositories. The download also includes a data dictionary and licensing information.

## Getting started with the notebook

In the [PyMetrics Starter Analysis notebook](https://www.kaggle.com/code/cagatayuresin/pymetrics-starter-analysis), I start with the project catalog and show how to combine the tables while preserving the origin of each row. From there, you can explore file complexity and maintainability, inspect class and function metrics, and see how Bandit groups findings by severity.

If you have already downloaded and extracted the dataset, you can open a single project in pandas from the directory containing `projects.csv`.

```python
from pathlib import Path

import pandas as pd

projects = pd.read_csv("projects.csv")
flask = projects.loc[projects["repo_name"] == "flask"].iloc[0]
folder = Path(flask["folder"])

print(flask["repo_url"], flask["commit_hash"])
classes = pd.read_csv(folder / "metrics_class.csv")
print(classes[["relative_path", "class_name", "nom", "cbo"]].head())
```

The last two columns bring us back to the question about class design. `nom` counts methods and `cbo` measures coupling between object classes. Changing the repository name lets you inspect the same fields in another project.

I included two details in the notebook that matter for research reuse. First, a missing measurement and a measured zero have different meanings. Second, if you want to evaluate a model on unfamiliar projects, keep all rows from a repository in the same split. The notebook demonstrates how to do that using `repo_url` and prepares a file-level feature table. Supervised defect prediction would require an additional source of defect labels.

## Using and citing PyMetrics

I released the [PyMetrics source code](https://github.com/cagatayuresin/py-metrics) under the MIT license and the [dataset](https://www.kaggle.com/datasets/cagatayuresin/pymetrics-python-software-metrics) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). If you use the dataset in a paper, thesis, or notebook, please credit the project and identify the version you used.

> Üresin, Çağatay (2026). *PyMetrics Python Software Metrics* (Version 1) [Dataset]. Kaggle. [Dataset page](https://www.kaggle.com/datasets/cagatayuresin/pymetrics-python-software-metrics).

For a first look at the 94 projects, I recommend starting with the notebook and following one measurement back to the source. If your research question calls for a different sample, the [dataset pipeline](https://github.com/cagatayuresin/py-metrics/tree/main/dataset) lets you choose your own repositories and collect the same four tables.
