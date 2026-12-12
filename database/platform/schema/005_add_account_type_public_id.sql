USE GlobalIoTPlatformDB;

ALTER TABLE account_types
ADD COLUMN public_id CHAR(36) NULL AFTER id;

ALTER TABLE account_types
ADD UNIQUE KEY uq_account_types_public_id (public_id);
