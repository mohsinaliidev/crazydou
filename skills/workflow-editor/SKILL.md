# Crazydou Workflow Editor Skill

## Foundation

Use @xyflow/react.

Do not build a custom canvas engine.

## Desktop layout

Top toolbar

Left:
Node Library

Center:
Canvas

Right:
Inspector

Bottom:
Execution panel

## Canvas capabilities

pan
zoom
fit view
minimap
background grid

drag nodes
connect nodes
select nodes
multi-select
delete
duplicate

prepare architecture for:

copy/paste
undo/redo
versioning
connection validation

## Node architecture

Nodes must be schema-driven.

Do NOT create an entirely different component for every integration.

Use NodeDefinition.

Variants:

compact
standard
agent

## Node summary

Display only useful high-level information on canvas.

Example:

Keyword Research

Country: US
Results: 100

Configured

Detailed settings belong in inspector.

## Inspector

Dynamic sections:

General
Inputs
Model
Instructions
Tools
Knowledge
Memory
Output
Advanced

Only display sections supported by the selected node.

## Execution

Statuses:

idle
queued
running
success
warning
error
waiting
waiting_approval

Execution visualization must not rely only on color.

## Mobile

Default:

Flow View

Canvas View is optional.

Node Library:
bottom sheet

Inspector:
bottom sheet

Do not squeeze desktop three-panel layout onto phones.
