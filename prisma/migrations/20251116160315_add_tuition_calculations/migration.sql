-- CreateTable
CREATE TABLE `tuition_calculations` (
    `id` VARCHAR(191) NOT NULL,
    `curriculumId` VARCHAR(191) NOT NULL,
    `totalCredits` INTEGER NOT NULL,
    `creditPrice` DECIMAL(15, 2) NOT NULL,
    `totalTuition` DECIMAL(15, 2) NOT NULL,
    `currency` VARCHAR(191) NOT NULL DEFAULT 'VND',
    `note` TEXT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `tuition_calculations_curriculumId_idx`(`curriculumId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `tuition_calculations` ADD CONSTRAINT `tuition_calculations_curriculumId_fkey` FOREIGN KEY (`curriculumId`) REFERENCES `curricula`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
