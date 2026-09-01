#!/usr/bin/env node

const { cpSync, existsSync, mkdirSync, symlinkSync } = require('fs')
const path = require('path')

const frontendRoot = __dirname
const standaloneRoot = path.join(frontendRoot, '.next', 'standalone')

function synchronizeDirectory(source, destination) {
  if (!existsSync(source)) {
    return
  }
  mkdirSync(path.dirname(destination), { recursive: true })
  cpSync(source, destination, { recursive: true, force: true })
}

synchronizeDirectory(path.join(frontendRoot, '.next', 'static'), path.join(standaloneRoot, '.next', 'static'))
const publicDestination = path.join(standaloneRoot, 'public')
if (!existsSync(publicDestination)) {
  symlinkSync(path.join(frontendRoot, 'public'), publicDestination, 'dir')
}

if (!process.env.PORT) {
  process.env.PORT = '3000'
}

process.chdir(standaloneRoot)
require(path.join(standaloneRoot, 'server.js'))
