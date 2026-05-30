-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Hôte : 127.0.0.1
-- Généré le : sam. 30 mai 2026 à 08:40
-- Version du serveur : 10.4.32-MariaDB
-- Version de PHP : 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Base de données : `auspice_facturation`
--

-- --------------------------------------------------------

--
-- Structure de la table `articles`
--

CREATE TABLE `articles` (
  `id` int(10) UNSIGNED NOT NULL,
  `name` varchar(160) NOT NULL,
  `description` text DEFAULT NULL,
  `price` int(10) UNSIGNED NOT NULL DEFAULT 0,
  `unit` varchar(60) NOT NULL DEFAULT 'unite',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `articles`
--

INSERT INTO `articles` (`id`, `name`, `description`, `price`, `unit`, `created_at`, `updated_at`) VALUES
(1, 'Consultation', 'Service de consultation professionnelle', 50000, 'heure', '2026-05-28 15:40:22', '2026-05-28 15:40:22'),
(2, 'Formation', 'Session de formation technique', 150000, 'jour', '2026-05-28 15:40:22', '2026-05-28 15:40:22'),
(3, 'Maintenance', 'Maintenance preventive equipement', 75000, 'intervention', '2026-05-28 15:40:22', '2026-05-28 15:40:22'),
(4, 'Installation', 'Installation et configuration', 100000, 'forfait', '2026-05-28 15:40:22', '2026-05-28 15:40:22'),
(5, 'Support technique', 'Support technique a distance', 25000, 'heure', '2026-05-28 15:40:22', '2026-05-28 15:40:22'),
(6, 'Audit', 'Audit et analyse systeme', 200000, 'mission', '2026-05-28 15:40:22', '2026-05-28 15:40:22'),
(7, 'Cacao a cannelle', '', 4000, 'unité', '2026-05-28 15:46:31', '2026-05-29 22:07:27'),
(8, 'King Power', '', 7000, 'unité', '2026-05-29 20:45:25', '2026-05-29 20:45:25'),
(9, 'Seven Care', '', 8000, 'unité', '2026-05-29 20:45:53', '2026-05-29 20:45:53'),
(10, 'Akkah Buah', '', 13000, 'unité', '2026-05-29 20:46:54', '2026-05-29 20:46:54'),
(11, 'Artère Free', '', 4000, 'unité', '2026-05-29 20:47:32', '2026-05-29 20:47:32'),
(12, 'Gélule Détox', '', 4000, 'unité', '2026-05-29 20:48:08', '2026-05-29 20:48:08'),
(13, 'Nature Vision', '', 7000, 'unité', '2026-05-29 20:49:29', '2026-05-29 22:03:49'),
(14, 'Cacao a la cannelle', '', 4000, 'unité', '2026-05-29 20:51:38', '2026-05-29 20:51:38'),
(15, 'Poudre de Baobab', '', 2500, 'unité', '2026-05-29 20:52:27', '2026-05-29 20:52:27'),
(16, 'Curcuma', '', 2500, 'unité', '2026-05-29 20:53:53', '2026-05-29 20:53:53'),
(17, ' corosole ', '', 4000, 'unité', '2026-05-29 20:54:51', '2026-05-29 20:54:51'),
(18, 'huile de sesames ', '', 4000, 'unité', '2026-05-29 20:55:31', '2026-05-29 20:55:31'),
(19, 'zéro Hemoides ', '', 7000, 'unité', '2026-05-29 20:56:22', '2026-05-29 20:56:22'),
(20, 'Poudre de moringa', '', 2500, 'unité', '2026-05-29 20:57:21', '2026-05-29 20:57:21'),
(21, 'Vision plus ', '', 6000, 'unité', '2026-05-29 20:58:23', '2026-05-29 20:58:23'),
(22, 'Gyma the ', '', 8000, 'unité', '2026-05-29 20:58:50', '2026-05-29 20:58:50'),
(23, 'Mauvaise alaine ', '', 4000, 'unité', '2026-05-29 20:59:22', '2026-05-29 20:59:22');

-- --------------------------------------------------------

--
-- Structure de la table `clients`
--

CREATE TABLE `clients` (
  `id` int(10) UNSIGNED NOT NULL,
  `name` varchar(180) NOT NULL,
  `address` text DEFAULT NULL,
  `phone` varchar(80) DEFAULT NULL,
  `email` varchar(180) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `clients`
--

INSERT INTO `clients` (`id`, `name`, `address`, `phone`, `email`, `created_at`, `updated_at`) VALUES
(3, 'AUSPICE NATURAL SOLUTION LLC', 'USA \nN° : Transitaire ', '+225 01 43 555 919', '', '2026-05-29 21:27:45', '2026-05-29 21:27:45'),
(4, 'AUSPICE NATURE SOLUTION LLC', 'Douala -Cameroun \nN°: Transitaire', ' +225 07 97 574 253', '', '2026-05-29 22:27:42', '2026-05-29 22:27:42');

-- --------------------------------------------------------

--
-- Structure de la table `company_info`
--

CREATE TABLE `company_info` (
  `id` int(10) UNSIGNED NOT NULL,
  `setting_key` varchar(60) NOT NULL,
  `setting_value` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `company_info`
--

INSERT INTO `company_info` (`id`, `setting_key`, `setting_value`, `created_at`, `updated_at`) VALUES
(1, 'name', 'Auspice SARL', '2026-05-28 15:40:23', '2026-05-28 15:40:23'),
(2, 'address', 'Abidjan, Cote d\'Ivoire', '2026-05-28 15:40:23', '2026-05-28 15:40:23'),
(3, 'phone', '+225 27 22 22 22 22', '2026-05-28 15:40:23', '2026-05-28 15:40:23'),
(4, 'email', 'contact@auspice.ci', '2026-05-28 15:40:23', '2026-05-28 15:40:23'),
(5, 'rc', 'RC: CI-ABJ-2024-B-12345', '2026-05-28 15:40:23', '2026-05-28 15:40:23'),
(6, 'nif', 'NIF: 123456789', '2026-05-28 15:40:23', '2026-05-28 15:40:23'),
(7, 'website', 'www.auspice.ci', '2026-05-28 15:40:23', '2026-05-28 15:40:23'),
(8, 'subtitle', 'Services Professionnels', '2026-05-28 15:40:23', '2026-05-28 15:40:23');

-- --------------------------------------------------------

--
-- Structure de la table `invoices`
--

CREATE TABLE `invoices` (
  `id` int(10) UNSIGNED NOT NULL,
  `invoice_number` varchar(40) NOT NULL,
  `client_name` varchar(180) NOT NULL,
  `client_address` text DEFAULT NULL,
  `client_phone` varchar(80) DEFAULT NULL,
  `client_email` varchar(180) DEFAULT NULL,
  `total` int(10) UNSIGNED NOT NULL DEFAULT 0,
  `invoice_date` date NOT NULL,
  `due_date` date NOT NULL,
  `status` enum('draft','sent','paid','cancelled') NOT NULL DEFAULT 'draft',
  `notes` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `invoices`
--

INSERT INTO `invoices` (`id`, `invoice_number`, `client_name`, `client_address`, `client_phone`, `client_email`, `total`, `invoice_date`, `due_date`, `status`, `notes`, `created_at`, `updated_at`) VALUES
(1, 'FAC-2026-001', 'AUSPICE NATURAL SOLUTION LLC', 'USA \nN° : Transitaire ', '+225 01 43 555 919', '', 400000, '2026-05-29', '2026-05-29', 'draft', '', '2026-05-29 22:15:52', '2026-05-29 22:15:52'),
(2, 'FAC-2026-002', 'AUSPICE NATURE SOLUTION LLC', 'Douala -Cameroun \nN°: Transitaire', ' +225 07 97 574 253', '', 414000, '2026-05-29', '2026-05-29', 'draft', '', '2026-05-29 22:30:08', '2026-05-29 22:30:08');

-- --------------------------------------------------------

--
-- Structure de la table `invoice_items`
--

CREATE TABLE `invoice_items` (
  `id` int(10) UNSIGNED NOT NULL,
  `invoice_id` int(10) UNSIGNED NOT NULL,
  `article_id` int(10) UNSIGNED DEFAULT NULL,
  `article_name` varchar(160) NOT NULL,
  `description` text DEFAULT NULL,
  `quantity` int(10) UNSIGNED NOT NULL DEFAULT 1,
  `unit_price` int(10) UNSIGNED NOT NULL DEFAULT 0,
  `unit` varchar(60) NOT NULL DEFAULT 'unite',
  `total` int(10) UNSIGNED NOT NULL DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `invoice_items`
--

INSERT INTO `invoice_items` (`id`, `invoice_id`, `article_id`, `article_name`, `description`, `quantity`, `unit_price`, `unit`, `total`, `created_at`) VALUES
(1, 1, 14, 'Cacao a la cannelle', '', 20, 4000, 'unité', 80000, '2026-05-29 22:15:52'),
(2, 1, 15, 'Poudre de Baobab', '', 5, 2500, 'unité', 12500, '2026-05-29 22:15:52'),
(3, 1, 16, 'Curcuma', '', 5, 2500, 'unité', 12500, '2026-05-29 22:15:52'),
(4, 1, 18, 'huile de sesames ', '', 5, 4000, 'unité', 20000, '2026-05-29 22:15:52'),
(5, 1, 19, 'zéro Hemoides ', '', 7, 7000, 'unité', 49000, '2026-05-29 22:15:52'),
(6, 1, 20, 'Poudre de moringa', '', 8, 2500, 'unité', 20000, '2026-05-29 22:15:52'),
(7, 1, 13, 'Nature Vision', '', 8, 7000, 'unité', 56000, '2026-05-29 22:15:52'),
(8, 1, 21, 'Vision plus ', '', 3, 6000, 'unité', 18000, '2026-05-29 22:15:52'),
(9, 1, 22, 'Gyma the ', '', 7, 8000, 'unité', 56000, '2026-05-29 22:15:52'),
(10, 1, 23, 'Mauvaise alaine ', '', 5, 4000, 'unité', 20000, '2026-05-29 22:15:52'),
(11, 1, 8, 'King Power', '', 8, 7000, 'unité', 56000, '2026-05-29 22:15:52'),
(12, 2, 8, 'King Power', '', 20, 7000, 'unité', 140000, '2026-05-29 22:30:08'),
(13, 2, 9, 'Seven Care', '', 10, 8000, 'unité', 80000, '2026-05-29 22:30:09'),
(14, 2, 10, 'Akkah Buah', '', 2, 13000, 'unité', 26000, '2026-05-29 22:30:09'),
(15, 2, 12, 'Gélule Détox', '', 15, 4000, 'unité', 60000, '2026-05-29 22:30:09'),
(16, 2, 13, 'Nature Vision', '', 4, 7000, 'unité', 28000, '2026-05-29 22:30:09'),
(17, 2, 11, 'Artère Free', '', 20, 4000, 'unité', 80000, '2026-05-29 22:30:09');

-- --------------------------------------------------------

--
-- Structure de la table `users`
--

CREATE TABLE `users` (
  `id` int(10) UNSIGNED NOT NULL,
  `username` varchar(50) NOT NULL,
  `password` varchar(100) NOT NULL,
  `name` varchar(100) NOT NULL,
  `role` enum('admin','caissiere') NOT NULL DEFAULT 'caissiere',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Déchargement des données de la table `users`
--

INSERT INTO `users` (`id`, `username`, `password`, `name`, `role`, `created_at`) VALUES
(1, 'admin', 'auspice2026', 'Administrateur', 'admin', '2026-05-28 15:40:23'),
(2, 'anna', 'anna123', 'Anna koffi', 'caissiere', '2026-05-28 15:48:28');

--
-- Index pour les tables déchargées
--

--
-- Index pour la table `articles`
--
ALTER TABLE `articles`
  ADD PRIMARY KEY (`id`);

--
-- Index pour la table `clients`
--
ALTER TABLE `clients`
  ADD PRIMARY KEY (`id`);

--
-- Index pour la table `company_info`
--
ALTER TABLE `company_info`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `company_info_key_unique` (`setting_key`);

--
-- Index pour la table `invoices`
--
ALTER TABLE `invoices`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `invoices_invoice_number_unique` (`invoice_number`);

--
-- Index pour la table `invoice_items`
--
ALTER TABLE `invoice_items`
  ADD PRIMARY KEY (`id`),
  ADD KEY `invoice_items_invoice_id_index` (`invoice_id`),
  ADD KEY `invoice_items_article_id_index` (`article_id`);

--
-- Index pour la table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `username` (`username`);

--
-- AUTO_INCREMENT pour les tables déchargées
--

--
-- AUTO_INCREMENT pour la table `articles`
--
ALTER TABLE `articles`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=24;

--
-- AUTO_INCREMENT pour la table `clients`
--
ALTER TABLE `clients`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT pour la table `company_info`
--
ALTER TABLE `company_info`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=9;

--
-- AUTO_INCREMENT pour la table `invoices`
--
ALTER TABLE `invoices`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT pour la table `invoice_items`
--
ALTER TABLE `invoice_items`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=18;

--
-- AUTO_INCREMENT pour la table `users`
--
ALTER TABLE `users`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- Contraintes pour les tables déchargées
--

--
-- Contraintes pour la table `invoice_items`
--
ALTER TABLE `invoice_items`
  ADD CONSTRAINT `invoice_items_article_id_fk` FOREIGN KEY (`article_id`) REFERENCES `articles` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `invoice_items_invoice_id_fk` FOREIGN KEY (`invoice_id`) REFERENCES `invoices` (`id`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
