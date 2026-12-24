# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/)
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Changed

- The "…" that marks a line waiting for its translation appears after one second instead of a quarter of a second, so it no longer flashes on lines that are translated right away. In "translate on hover" mode it still comes at once, since you asked for that line.

### Fixed

- A line whose translation was still on its way when you changed the reading language no longer comes back in the old language.

### Added

- Live chat translation for Bilibili web lives (`live.bilibili.com`), built from Douyin Chat Translator 1.0.0 (`0d2b46f`).
