CREATE TABLE logs (
    
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    seq_id BIGINT GENERATED ALWAYS AS IDENTITY UNIQUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    server_name TEXT NOT NULL,
    info TEXT

);

INSERT INTO logs (server_name, info) VALUES
('init_script', 'Initializng services.'),
('init_script', 'Initializng services.'),
('init_script', 'Initializng services.');