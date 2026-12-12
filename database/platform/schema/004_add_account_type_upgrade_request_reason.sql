USE GlobalIoTPlatformDB;

ALTER TABLE account_type_upgrade_requests
ADD COLUMN request_reason VARCHAR(1000) NULL
AFTER requested_account_type_id;
