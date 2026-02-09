import { Dexie } from "dexie"

export const db = new Dexie("myPlanDB")
db.version(3).stores({
    users: "id, username, needsBackup",
    goals: "++id, userId, createdAt, updatedAt, needsBackup, deletedAt",
    task: "++id, userId, goalId, createdAt, updatedAt, needsBackup, deletedAt",
    subTask: "++id, userId, taskId, createdAt, updatedAt, needsBackup, deletedAt",
    taskHistory:
        "++id, userId, taskId, goalId, date, status, createdAt, [userId+taskId+date]",
    schedules: "++id, userId, createdAt, updatedAt, needsBackup, deletedAt",
    notes: "++id, userId, createdAt, updatedAt, needsBackup, deletedAt",
    noteContexts: "id, userId, notesId, createdAt, updatedAt,  needsBackup, deletedAt",
    workout: "++id, userId, createdAt, updatedAt, needsBackup, deletedAt",
    foodIntake: "++id, userId, createdAt, updatedAt, needsBackup, deletedAt",
    learnSkills: "++id, userId, createdAt, updatedAt, needsBackup, deletedAt",
    checkPoints: "++id, userId, createdAt, updatedAt, needsBackup, deletedAt",
    successChecklist: "++id, userId, createdAt, updatedAt, needsBackup, deletedAt",
    dailyTimeTable: "++id, userId, createdAt, updatedAt, needsBackup, deletedAt",
    anyTracker: "++id, userId, createdAt, updatedAt, needsBackup, deletedAt",
    visionBoard: "++id, userId, createdAt, updatedAt, needsBackup, deletedAt",
    weightBoard: "++id, userId, createdAt, updatedAt, needsBackup, deletedAt",
    media: "id, userId, createdAt, updatedAt, needsBackup, deletedAt"
})